import assert from "node:assert/strict";
import test from "node:test";

import { prepareDishImport, preparePriceImport, normalizeFullBackupPayload } from "./importers.ts";
import {
  buildPriceMap,
  generatePlan,
  getRecommendation,
  ingredientCost,
  totalDishCost,
} from "./selectors.ts";
import { cookReducer } from "./store/reducer.ts";
import type { CookState, Dish, Price } from "./types.ts";

const tomatoEgg: Dish = {
  id: "dish_tomato_egg",
  name: "番茄炒蛋",
  cookTime: 15,
  fatigueDays: 2,
  steps: ["炒鸡蛋", "炒番茄", "回锅调味"],
  ingredients: [
    { name: "番茄", grams: 300, price: 0, required: true },
    { name: "鸡蛋", grams: 180, price: 0, required: true },
    { name: "葱花", grams: 15, price: 1.2, required: false },
  ],
};

const kungPao: Dish = {
  id: "dish_kungpao",
  name: "宫保鸡丁",
  cookTime: 30,
  fatigueDays: 1,
  steps: ["备料", "炒鸡丁", "调味出锅"],
  ingredients: [{ name: "鸡胸肉", grams: 300, price: 0, required: true }],
};

const prices: Price[] = [
  { id: "price_tomato", name: "番茄", pricePer500: 6 },
  { id: "price_egg", name: "鸡蛋", pricePer500: 10 },
  { id: "price_chicken", name: "鸡胸肉", pricePer500: 18 },
];

test("recommendation keeps legacy ordering by cooldown then last eaten date", () => {
  const state: CookState = {
    dishes: [tomatoEgg, kungPao],
    logs: [
      { date: "2026-03-27", dishIds: ["dish_tomato_egg"] },
      { date: "2026-03-28", dishIds: ["dish_kungpao"] },
    ],
    prices: [],
  };

  const recommendation = getRecommendation(state, "2026-03-29");
  assert.ok(recommendation);
  assert.equal(recommendation.dish.id, "dish_tomato_egg");
  assert.equal(recommendation.remaining, 0);
});

test("plan generation writes picks into virtual logs for later days", () => {
  const state: CookState = {
    dishes: [tomatoEgg, kungPao],
    logs: [],
    prices: [],
  };

  const plan = generatePlan(state, "2026-03-29", 3);
  assert.equal(plan.length, 3);
  assert.deepEqual(
    plan.map((item) => item.dish.id),
    ["dish_tomato_egg", "dish_kungpao", "dish_tomato_egg"],
  );
});

test("ingredient and dish cost use price map for required ingredients and fixed price for optional ones", () => {
  const priceMap = buildPriceMap(prices);
  assert.equal(ingredientCost(tomatoEgg.ingredients[0], priceMap), 3.6);
  assert.equal(ingredientCost(tomatoEgg.ingredients[1], priceMap), 3.6);
  assert.equal(ingredientCost(tomatoEgg.ingredients[2], priceMap), 1.2);
  assert.equal(totalDishCost(tomatoEgg, priceMap), 8.4);
});

test("dish importer accepts chinese keys and skips invalid entries", () => {
  const payload = {
    dishes: [
      {
        菜名: "青椒肉丝",
        做饭时间: 18,
        厌倦度: 4,
        必需品原料: {
          猪里脊: "200g",
          青椒: "150g",
        },
        流程: ["切丝", "滑炒", "翻炒出锅"],
      },
      {
        invalid: true,
      },
    ],
  };

  const result = prepareDishImport(payload, 0);
  assert.equal(result.dishes.length, 1);
  assert.equal(result.skippedCount, 1);
  assert.equal(result.dishes[0].name, "青椒肉丝");
  assert.equal(result.dishes[0].ingredients.length, 2);
});

test("price importer accepts object payload and full backup normalization keeps all arrays", () => {
  const importedPrices = preparePriceImport({
    prices: [
      { 名称: "土豆", 价格: 4.5 },
      { ingredient: "洋葱", price_per_500g: 3.8 },
    ],
  });

  assert.equal(importedPrices.prices.length, 2);
  assert.equal(importedPrices.prices[0].pricePer500, 4.5);

  const normalized = normalizeFullBackupPayload({
    dishes: [tomatoEgg],
    logs: [{ date: "2026-03-29", dishIds: ["dish_tomato_egg"] }],
    prices,
  });

  assert.ok(normalized);
  assert.equal(normalized.dishes.length, 1);
  assert.equal(normalized.logs.length, 1);
  assert.equal(normalized.prices.length, 3);
});

test("reducer removes deleted dish from related logs and clears empty log rows", () => {
  const initial: CookState = {
    dishes: [tomatoEgg, kungPao],
    logs: [{ date: "2026-03-29", dishIds: ["dish_tomato_egg"] }],
    prices,
  };

  const next = cookReducer(initial, { type: "dish/delete", dishId: "dish_tomato_egg" });
  assert.equal(next.dishes.length, 1);
  assert.equal(next.logs.length, 0);
});
