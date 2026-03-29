import type { Ingredient } from "./types.ts";

const currencyFormatter = new Intl.NumberFormat("zh-CN", {
  style: "currency",
  currency: "CNY",
  minimumFractionDigits: 2,
});

export function toDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDateString(dateStr: string) {
  const [year, month, day] = dateStr.split("-").map(Number);
  return new Date(year, (month || 1) - 1, day || 1);
}

export function addDays(dateStr: string, days: number) {
  const date = parseDateString(dateStr);
  date.setDate(date.getDate() + days);
  return toDateString(date);
}

export function daysBetween(a: Date, b: Date) {
  const start = new Date(a.getFullYear(), a.getMonth(), a.getDate());
  const end = new Date(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.floor((end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
}

export function formatDateCn(dateStr: string) {
  const [year, month, day] = dateStr.split("-");
  return `${year}年${month}月${day}日`;
}

export function formatCurrency(value: number) {
  return currencyFormatter.format(Number.isFinite(value) ? value : 0);
}

export function formatCookTime(minutes: number) {
  return minutes > 0 ? `${minutes} 分钟` : "时间未填写";
}

export function formatFatigueDays(days: number) {
  return `${days || 0} 天`;
}

export function formatIngredientLine(ingredient: Ingredient, priceLabel: string) {
  const grams = ingredient.grams ? `${ingredient.grams}g` : "";
  return [ingredient.name, grams, priceLabel].filter(Boolean).join(" · ");
}
