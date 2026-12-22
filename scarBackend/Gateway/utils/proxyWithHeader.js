import proxy from "express-http-proxy";

export const proxyWithHeader = (serviceUrl) => {
  return proxy(serviceUrl, {
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
      proxyReqOpts.headers["x-user-id"] = srcReq.headers["x-user-id"];
      proxyReqOpts.headers["x-user-email"] = srcReq.headers["x-user-email"];
      proxyReqOpts.headers["x-user-name"] = srcReq.headers["x-user-name"];
      proxyReqOpts.headers["x-user-avatar"] = srcReq.headers["x-user-avatar"];
      proxyReqOpts.headers["x-session-id"] = srcReq.headers["x-session-id"];

      return proxyReqOpts;
    },
  });
};