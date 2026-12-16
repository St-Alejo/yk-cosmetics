import { test } from "node:test";
import assert from "node:assert/strict";
import { origenDelSitio } from "../lib/sitio.ts";

test("la URL del sitio se limpia de espacios, saltos y BOM", () => {
  assert.equal(origenDelSitio({ NEXT_PUBLIC_SITE_URL: "﻿https://yk.example.co/\r\n" }), "https://yk.example.co");
});

test("sin URL propia usa el dominio de producción de Vercel", () => {
  assert.equal(origenDelSitio({ VERCEL_PROJECT_PRODUCTION_URL: "yk-cosmetics.vercel.app" }), "https://yk-cosmetics.vercel.app");
});

test("una URL mal escrita cae al siguiente candidato y, sin ninguno, a localhost", () => {
  assert.equal(
    origenDelSitio({ NEXT_PUBLIC_SITE_URL: "yk sin protocolo", VERCEL_PROJECT_PRODUCTION_URL: "yk.vercel.app" }),
    "https://yk.vercel.app",
  );
  assert.equal(origenDelSitio({}), "http://localhost:3000");
});
