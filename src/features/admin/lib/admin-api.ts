import ky from "ky";

export const adminApi = ky.create({
  prefixUrl: "/api/admin",
  credentials: "include",
  hooks: {
    beforeError: [
      async (error) => {
        if (error.response?.status === 401 && typeof window !== "undefined") {
          window.location.href = "/login";
        }
        return error;
      },
    ],
  },
});