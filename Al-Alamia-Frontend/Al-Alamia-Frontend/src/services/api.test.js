import MockAdapter from "axios-mock-adapter";
import { beforeEach, describe, expect, it, vi } from "vitest";

import api, { API_BASE_URL, refreshClient } from "./api";

let apiMock;
let refreshMock;

beforeEach(() => {
  apiMock = new MockAdapter(api);
  refreshMock = new MockAdapter(refreshClient);
  vi.spyOn(window, "location", "get").mockReturnValue({
    pathname: "/client/dashboard",
    assign: vi.fn(),
  });
});

const refreshOk = {
  succeeded: true,
  data: { token: "new-access", refreshToken: "new-refresh", user: { id: 1 } },
};

describe("api client", () => {
  it("uses /api as the base URL when VITE_API_URL is not set", () => {
    expect(API_BASE_URL).toBe("/api");
  });

  it("sends the stored access token", async () => {
    localStorage.setItem("token", "abc");
    apiMock.onGet("/ping").reply((config) => [200, { auth: config.headers.Authorization }]);

    const res = await api.get("/ping");

    expect(res.data.auth).toBe("Bearer abc");
  });

  it("refreshes once on 401, stores the new tokens and retries the request", async () => {
    localStorage.setItem("token", "old");
    localStorage.setItem("refreshToken", "r1");

    apiMock.onGet("/secret").replyOnce(401);
    apiMock.onGet("/secret").reply((config) => [200, { seen: config.headers.Authorization }]);
    refreshMock.onPost("/Auth/refresh").reply(200, refreshOk);

    const res = await api.get("/secret");

    expect(res.data.seen).toBe("Bearer new-access");
    expect(localStorage.getItem("token")).toBe("new-access");
    expect(localStorage.getItem("refreshToken")).toBe("new-refresh");
    expect(refreshMock.history.post).toHaveLength(1);
    expect(refreshMock.history.post[0].data).toBe(JSON.stringify({ refreshToken: "r1" }));
  });

  it("shares a single refresh between parallel requests", async () => {
    localStorage.setItem("token", "old");
    localStorage.setItem("refreshToken", "r1");

    apiMock.onGet(/\/p\d/).reply((config) =>
      config.headers.Authorization === "Bearer new-access" ? [200, "ok"] : [401]
    );
    refreshMock.onPost("/Auth/refresh").reply(200, refreshOk);

    await Promise.all([api.get("/p1"), api.get("/p2"), api.get("/p3")]);

    expect(refreshMock.history.post).toHaveLength(1);
  });

  it("clears the session and goes to /login when refresh fails", async () => {
    localStorage.setItem("token", "old");
    localStorage.setItem("refreshToken", "bad");
    localStorage.setItem("user", "{}");

    apiMock.onGet("/secret").reply(401);
    refreshMock.onPost("/Auth/refresh").reply(401);

    await expect(api.get("/secret")).rejects.toBeTruthy();

    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("refreshToken")).toBeNull();
    expect(localStorage.getItem("user")).toBeNull();
    expect(window.location.assign).toHaveBeenCalledWith("/login");
  });

  it("does not try to refresh when there is no refresh token", async () => {
    apiMock.onGet("/secret").reply(401);

    await expect(api.get("/secret")).rejects.toBeTruthy();

    expect(refreshMock.history.post).toHaveLength(0);
  });

  it("does not refresh for a wrong password on login", async () => {
    localStorage.setItem("refreshToken", "r1");
    apiMock.onPost("/Auth/login").reply(401, { errors: ["Invalid credentials"] });

    await expect(api.post("/Auth/login", {})).rejects.toBeTruthy();

    expect(refreshMock.history.post).toHaveLength(0);
  });

  it("never retries a request more than once", async () => {
    localStorage.setItem("token", "old");
    localStorage.setItem("refreshToken", "r1");

    apiMock.onGet("/always401").reply(401);
    refreshMock.onPost("/Auth/refresh").reply(200, refreshOk);

    await expect(api.get("/always401")).rejects.toBeTruthy();

    expect(apiMock.history.get).toHaveLength(2);
  });
});
