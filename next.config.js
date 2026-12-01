/** @type {import('next').NextConfig} */
module.exports = {
 serverExternalPackages: ['sql.js', 'bcryptjs'],
};

// CAYO_SECURITY_HEADERS

module.exports.poweredByHeader = false;

module.exports.headers = async function () {
  const securityHeaders = [
    {
      key: "X-Content-Type-Options",
      value: "nosniff"
    },
    {
      key: "X-Frame-Options",
      value: "DENY"
    },
    {
      key: "Referrer-Policy",
      value: "strict-origin-when-cross-origin"
    },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=()"
    },
    {
      key: "Content-Security-Policy",
      value: "object-src 'none'; base-uri 'self'; frame-ancestors 'none';"
    },
    {
      key: "Content-Security-Policy-Report-Only",
      value: "script-src 'self'; object-src 'none'; base-uri 'self';"
    }
  ];

  if (process.env.NODE_ENV === "production") {
    securityHeaders.push({
      key: "Strict-Transport-Security",
      value: "max-age=31536000"
    });
  }

  return [
    {
      source: "/:path*",
      headers: securityHeaders
    },
    {
      source: "/api/:path*",
      headers: [
        {
          key: "Cache-Control",
          value: "no-store, private, max-age=0"
        },
        {
          key: "X-Robots-Tag",
          value: "noindex, nofollow"
        }
      ]
    }
  ];
};
