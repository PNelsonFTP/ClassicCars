import { EventEmitter } from "node:events";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { safeRequest } from "../server/safe-fetch";

const net = vi.hoisted(() => ({ lookup: vi.fn(), request: vi.fn() }));
vi.mock("node:dns/promises", () => ({ lookup: net.lookup }));
vi.mock("node:https", () => ({ request: net.request }));

function response(statusCode: number, complete = true) {
  net.request.mockImplementationOnce((_url, _options, incoming) => {
    const req = new EventEmitter();
    return Object.assign(req, {
      setTimeout: vi.fn(),
      end() {
        const res = Object.assign(new EventEmitter(), {
          statusCode,
          complete,
          headers: statusCode === 302 ? { location: "/inventory" } : {},
        });
        incoming(res);
        res.emit("data", Buffer.from("body"));
        res.emit("end");
      },
    });
  });
}

const url = "https://example.com/start";
beforeEach(() => {
  net.lookup
    .mockReset()
    .mockResolvedValue([{ address: "93.184.216.34", family: 4 }]);
  net.request.mockReset();
});
describe("bounded source requests", () => {
  it("stops during DNS and never sends a late request", async () => {
    let resume!: () => void;
    net.lookup.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resume = () => resolve([{ address: "93.184.216.34", family: 4 }]);
        }),
    );
    await expect(safeRequest(url, { deadlineMs: 10 })).rejects.toThrow(
      /overall deadline/,
    );
    resume();
    await new Promise((resolve) => setImmediate(resolve));
    expect(net.request).not.toHaveBeenCalled();
  });
  it("charges each redirect and reports completed phases", async () => {
    response(302);
    response(200);
    const beforeRedirect = vi.fn(),
      timing = vi.fn();
    await expect(
      safeRequest(url, { beforeRedirect, timing }),
    ).resolves.toMatchObject({ status: 200, body: "body" });
    expect(beforeRedirect).toHaveBeenCalledExactlyOnceWith(
      "https://example.com/inventory",
    );
    expect(timing.mock.calls.map(([phase]) => phase)).toEqual([
      "dns",
      "firstByte",
      "body",
      "dns",
      "firstByte",
      "body",
      "request",
    ]);
    expect(net.lookup).toHaveBeenCalledTimes(2);
  });
  it("honors the caller's redirect ceiling", async () => {
    response(302);
    await expect(safeRequest(url, { redirects: 3 })).rejects.toThrow(
      /redirect blocked/,
    );
    expect(net.request).toHaveBeenCalledTimes(1);
  });
  it("rejects incomplete responses", async () => {
    response(200, false);
    await expect(safeRequest(url)).rejects.toThrow(
      /Incomplete source response/,
    );
  });
});
