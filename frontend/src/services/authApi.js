import { post } from "./api";

export const registerBuyer = (form) => post("/auth/register", form);
export const registerOwnerApi = (form) => post("/auth/register-owner", form);
