
import proxy from "express-http-proxy";

export const proxyWithHeader = (serviceUrl, options = {}) => {
  return proxy(serviceUrl, {
    ...options,

    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
      const headersToForward = [
        "x-user-id",
        "x-user-email",
        "x-user-name",
        "x-user-fullname",
        "x-user-avatar",
        "x-session-id",
      ];

      headersToForward.forEach((header) => {
        const value = srcReq.headers[header];

        if (value !== undefined) {
          proxyReqOpts.headers[header] = value;
        }
      });

      return proxyReqOpts;
    },
  });
};
