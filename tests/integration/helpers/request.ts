import request, { Test, SuperTest } from "supertest";
import app from "../../../src/app";

// admin:admin123
const BASIC = `Basic ${Buffer.from("admin:admin123").toString("base64")}`;

type Method = "get" | "post" | "patch" | "put" | "delete";

function make(method: Method, url: string): Test {
  return (request(app) as SuperTest<Test>)
    [method](url)
    .set("Authorization", BASIC);
}

export const api = {
  get   : (url: string) => make("get",    url),
  post  : (url: string) => make("post",   url),
  patch : (url: string) => make("patch",  url),
  put   : (url: string) => make("put",    url),
  delete: (url: string) => make("delete", url),

  withToken: (token: string) => ({
    get   : (url: string) => make("get",    url).set("x-access-token", token),
    post  : (url: string) => make("post",   url).set("x-access-token", token),
    patch : (url: string) => make("patch",  url).set("x-access-token", token),
    put   : (url: string) => make("put",    url).set("x-access-token", token),
    delete: (url: string) => make("delete", url).set("x-access-token", token),
  }),
};
