import { MainClient } from "pokenode-ts";

export const pokeapi = new MainClient({ baseURL: process.env.API });
