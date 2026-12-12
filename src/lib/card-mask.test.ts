import { test } from "node:test";
import assert from "node:assert/strict";
import { cardBrand, maskCard, maskCep, maskDoc, maskExpiry } from "./card-mask.ts";

test("formata cartão, validade e CEP", () => {
  assert.equal(maskCard("4111111111111111"), "4111 1111 1111 1111");
  assert.equal(maskExpiry("1229"), "12/29");
  assert.equal(maskExpiry("1"), "1");
  assert.equal(maskCep("88220000"), "88220-000");
});

test("formata CPF e CNPJ", () => {
  assert.equal(maskDoc("12345678901"), "123.456.789-01");
  assert.equal(maskDoc("12345678000199"), "12.345.678/0001-99");
});

test("reconhece a bandeira", () => {
  assert.equal(cardBrand("4111 1111"), "Visa");
  assert.equal(cardBrand("5500"), "Mastercard");
  assert.equal(cardBrand("3782"), "Amex");
  assert.equal(cardBrand("9"), null);
});
