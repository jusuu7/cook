import { Drawer } from "antd";
import {
  ArrowRight,
  BookOpen,
  CalendarRange,
  ChefHat,
  Clock3,
  Download,
  Flame,
  Palette,
  Plus,
  Scale,
  Settings2,
  Sparkles,
  Trash2,
  Upload,
  Wallet,
} from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import {
  Badge,
  Button,
  Callout,
  EmptyState,
  SectionTitle,
  StatCard,
  Surface,
  useDesignTheme,
} from "@/design-system";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

import { COOK_TABS, isCookTab } from "./constants.ts";
import { DishEditor } from "./components/DishEditor.tsx";
import { PriceEditor } from "./components/PriceEditor.tsx";
import {
  formatCookTime,
  formatCurrency,
  formatDateCn,
  formatFatigueDays,
  formatIngredientLine,
  toDateString,
} from "./formatters.ts";
import {
  normalizeFullBackupPayload,
  parseJsonText,
  prepareDishImport,
  preparePriceImport,
  sanitizeDish,
  uid,
} from "./importers.ts";
import {
  buildLastEatenMap,
  buildPriceMap,
  cooldownRemaining,
  generatePlan,
  getDaysSinceLastCooked,
  getLogForDate,
  getRecommendation,
  ingredientPriceLabel,
  resolveDishIngredients,
  sortDishes,
  sortPrices,
  totalDishCost,
} from "./selectors.ts";
import { useCookState } from "./store/useCookState.ts";
import type {
  CookTab,
  Dish,
  DishFormValues,
  IngredientFormValue,
  MealLog,
  Price,
  PriceFormValues,
  RecommendationResult,
} from "./types.ts";

const tabMeta: Record<
  CookTab,
  {
    label: string;
    description: string;
    icon: typeof Sparkles;
  }
> = {
  today: {
    label: "今日",
    description: "看推荐、记今天吃了什么，也可以给历史日期补录。",
    icon: Sparkles,
  },
  dishes: {
    label: "菜品",
    description: "管理菜谱、原料与烹饪步骤，桌面端双栏编辑，移动端抽屉编辑。",
    icon: BookOpen,
  },
  plan: {
    label: "计划",
    description: "按现有冷却规则生成 7 天和 30 天菜单，避免连续吃腻。",
    icon: CalendarRange,
  },
  prices: {
    label: "菜价",
    description: "维护原料斤价，必需原料会自动换算到每道菜的成本。",
    icon: Scale,
  },
  settings: {
    label: "设置",
    description: "导入导出、清空数据，以及单菜品 JSON 编辑。",
    icon: Settings2,
  },
};

const themeMeta = {
  rainforest: {
    label: "Rainforest",
    description: "更有品牌感的明亮主题。",
  },
  neutral: {
    label: "Neutral",
    description: "更克制、更偏工具化的明亮主题。",
  },
} as const;

const nativeInputClassName =
  "h-12 w-full rounded-card border border-line/70 bg-surface px-4 text-sm text-primary-text shadow-inset outline-none transition placeholder:text-soft-text focus:border-primary/35 focus:ring-2 focus:ring-primary/15";

function createEmptyIngredientValue(): IngredientFormValue {
  return { name: "", grams: "", price: "" };
}

function createEmptyDishForm(): DishFormValues {
  return {
    id: "",
    name: "",
    cookTime: "",
    fatigueDays: "",
    stepsText: "",
    requiredIngredients: [createEmptyIngredientValue()],
    optionalIngredients: [createEmptyIngredientValue()],
  };
}

function createDishFormValues(dish: Dish): DishFormValues {
  return {
    id: dish.id,
    name: dish.name,
    cookTime: dish.cookTime ? String(dish.cookTime) : "",
    fatigueDays: dish.fatigueDays ? String(dish.fatigueDays) : "",
    stepsText: dish.steps.join("\n"),
    requiredIngredients: dish.ingredients
      .filter((ingredient) => ingredient.required)
      .map((ingredient) => ({
        name: ingredient.name,
        grams: ingredient.grams ? String(ingredient.grams) : "",
        price: "",
      })),
    optionalIngredients: dish.ingredients
      .filter((ingredient) => !ingredient.required)
      .map((ingredient) => ({
        name: ingredient.name,
        grams: ingredient.grams ? String(ingredient.grams) : "",
        price: ingredient.price ? String(ingredient.price) : "",
      })),
  };
}

function buildDishFromForm(values: DishFormValues) {
  const requiredIngredients = values.requiredIngredients
    .map((ingredient) => ({
      name: ingredient.name.trim(),
      grams: Number(ingredient.grams) || 0,
      price: 0,
      required: true,
    }))
    .filter((ingredient) => ingredient.name);

  const optionalIngredients = values.optionalIngredients
    .map((ingredient) => ({
      name: ingredient.name.trim(),
      grams: Number(ingredient.grams) || 0,
      price: Number(ingredient.price) || 0,
      required: false,
    }))
    .filter((ingredient) => ingredient.name);

  return {
    id: values.id || uid("d"),
    name: values.name.trim(),
    cookTime: Number(values.cookTime) || 0,
    fatigueDays: Number(values.fatigueDays) || 0,
    steps: values.stepsText.split(/\r?\n/).map((step) => step.trim()).filter(Boolean),
    ingredients: [...requiredIngredients, ...optionalIngredients],
  } satisfies Dish;
}

function createEmptyPriceForm(): PriceFormValues {
  return {
    id: "",
    name: "",
    pricePer500: "",
  };
}

function createPriceFormValues(price: Price): PriceFormValues {
  return {
    id: price.id,
    name: price.name,
    pricePer500: price.pricePer500 ? String(price.pricePer500) : "",
  };
}

function buildPriceFromForm(values: PriceFormValues) {
  return {
    id: values.id || uid("p"),
    name: values.name.trim(),
    pricePer500: Number(values.pricePer500) || 0,
  } satisfies Price;
}

function createDownload(filename: string, payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function getDishById(dishes: Dish[], dishId: string) {
  return dishes.find((dish) => dish.id === dishId);
}

function countMeals(logs: MealLog[]) {
  return logs.reduce((sum, log) => sum + log.dishIds.length, 0);
}

function getRequiredIngredientText(dish: Dish, priceMap: ReturnType<typeof buildPriceMap>) {
  const requiredIngredients = dish.ingredients.filter((ingredient) => ingredient.required);
  if (!requiredIngredients.length) return "无";
  return requiredIngredients.map((ingredient) => formatIngredientLine(ingredient, ingredientPriceLabel(ingredient, priceMap))).join("，");
}

function getOptionalIngredientText(dish: Dish, priceMap: ReturnType<typeof buildPriceMap>) {
  const optionalIngredients = dish.ingredients.filter((ingredient) => !ingredient.required);
  if (!optionalIngredients.length) return "无";
  return optionalIngredients.map((ingredient) => formatIngredientLine(ingredient, ingredientPriceLabel(ingredient, priceMap))).join("，");
}

function getPriceUsageCount(dishes: Dish[], price: Price) {
  return dishes.filter((dish) =>
    dish.ingredients.some((ingredient) => ingredient.required && ingredient.name.trim().toLowerCase() === price.name.trim().toLowerCase()),
  ).length;
}

function createNextSearchParams(searchParams: URLSearchParams, tab: CookTab) {
  const next = new URLSearchParams(searchParams);
  next.set("tab", tab);
  return next;
}

export default function CookApp() {
  const isMobile = useIsMobile();
  const { state, dispatch } = useCookState();
  const { themeName, setTheme } = useDesignTheme();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawTab = searchParams.get("tab");
  const activeTab: CookTab = isCookTab(rawTab) ? rawTab : "today";
  const activeMeta = tabMeta[activeTab];
  const todayStr = toDateString(new Date());
  const priceMap = buildPriceMap(state.prices);
  const recommendation = getRecommendation(state, todayStr);
  const lastMap = buildLastEatenMap(state.logs);
  const totalMeals = countMeals(state.logs);
  const sortedDishes = sortDishes(state.dishes);
  const sortedPrices = sortPrices(state.prices);

  const [selectedDishId, setSelectedDishId] = useState(state.dishes[0]?.id ?? "");
  const [isCreatingDish, setIsCreatingDish] = useState(state.dishes.length === 0);
  const [dishForm, setDishForm] = useState<DishFormValues>(
    state.dishes[0] ? createDishFormValues(state.dishes[0]) : createEmptyDishForm(),
  );
  const [dishDrawerOpen, setDishDrawerOpen] = useState(false);

  const [selectedPriceId, setSelectedPriceId] = useState(state.prices[0]?.id ?? "");
  const [isCreatingPrice, setIsCreatingPrice] = useState(state.prices.length === 0);
  const [priceForm, setPriceForm] = useState<PriceFormValues>(
    state.prices[0] ? createPriceFormValues(state.prices[0]) : createEmptyPriceForm(),
  );
  const [priceDrawerOpen, setPriceDrawerOpen] = useState(false);

  const [todayDishId, setTodayDishId] = useState(state.dishes[0]?.id ?? "");
  const [logDate, setLogDate] = useState(todayStr);
  const [logDishId, setLogDishId] = useState(state.dishes[0]?.id ?? "");

  const [weekDraftDate, setWeekDraftDate] = useState(todayStr);
  const [weekStartDate, setWeekStartDate] = useState(todayStr);
  const [monthDraftDate, setMonthDraftDate] = useState(todayStr);
  const [monthStartDate, setMonthStartDate] = useState(todayStr);

  const [jsonDishId, setJsonDishId] = useState(state.dishes[0]?.id ?? "");
  const [jsonEditorValue, setJsonEditorValue] = useState("");

  const fullBackupInputRef = useRef<HTMLInputElement>(null);
  const dishImportInputRef = useRef<HTMLInputElement>(null);
  const priceImportInputRef = useRef<HTMLInputElement>(null);

  const activeDish = !isCreatingDish ? getDishById(state.dishes, selectedDishId) ?? null : null;
  const activePrice = !isCreatingPrice ? state.prices.find((price) => price.id === selectedPriceId) ?? null : null;
  const todayLog = getLogForDate(state.logs, todayStr);
  const selectedLog = getLogForDate(state.logs, logDate);
  const weekPlan = generatePlan(state, weekStartDate, 7);
  const monthPlan = generatePlan(state, monthStartDate, 30);

  useEffect(() => {
    if (!isCookTab(rawTab)) {
      setSearchParams(createNextSearchParams(searchParams, "today"), { replace: true });
    }
  }, [rawTab, searchParams, setSearchParams]);

  useEffect(() => {
    const firstDish = state.dishes[0];
    if (!firstDish) {
      setSelectedDishId("");
      setTodayDishId("");
      setLogDishId("");
      setJsonDishId("");
      if (!isCreatingDish) setIsCreatingDish(true);
      return;
    }

    if (!state.dishes.some((dish) => dish.id === todayDishId)) {
      setTodayDishId(firstDish.id);
    }
    if (!state.dishes.some((dish) => dish.id === logDishId)) {
      setLogDishId(firstDish.id);
    }
    if (!state.dishes.some((dish) => dish.id === jsonDishId)) {
      setJsonDishId(firstDish.id);
    }
    if (!isCreatingDish && !state.dishes.some((dish) => dish.id === selectedDishId)) {
      setSelectedDishId(firstDish.id);
      setDishForm(createDishFormValues(firstDish));
    }
  }, [isCreatingDish, jsonDishId, logDishId, selectedDishId, state.dishes, todayDishId]);

  useEffect(() => {
    const firstPrice = state.prices[0];
    if (!firstPrice) {
      setSelectedPriceId("");
      if (!isCreatingPrice) setIsCreatingPrice(true);
      return;
    }

    if (!isCreatingPrice && !state.prices.some((price) => price.id === selectedPriceId)) {
      setSelectedPriceId(firstPrice.id);
      setPriceForm(createPriceFormValues(firstPrice));
    }
  }, [isCreatingPrice, selectedPriceId, state.prices]);

  function navigateTab(tab: CookTab) {
    setSearchParams(createNextSearchParams(searchParams, tab));
  }

  function handleDishFieldChange(field: keyof DishFormValues, value: string) {
    setDishForm((current) => ({ ...current, [field]: value }));
  }

  function handleDishIngredientChange(
    group: "requiredIngredients" | "optionalIngredients",
    index: number,
    field: "name" | "grams" | "price",
    value: string,
  ) {
    setDishForm((current) => ({
      ...current,
      [group]: current[group].map((ingredient, ingredientIndex) =>
        ingredientIndex === index ? { ...ingredient, [field]: value } : ingredient,
      ),
    }));
  }

  function handleDishIngredientAdd(group: "requiredIngredients" | "optionalIngredients") {
    setDishForm((current) => ({
      ...current,
      [group]: [...current[group], createEmptyIngredientValue()],
    }));
  }

  function handleDishIngredientRemove(group: "requiredIngredients" | "optionalIngredients", index: number) {
    setDishForm((current) => ({
      ...current,
      [group]: current[group].filter((_, ingredientIndex) => ingredientIndex !== index),
    }));
  }

  function resetDishEditor() {
    setDishForm(createEmptyDishForm());
    setSelectedDishId("");
    setIsCreatingDish(true);
  }

  function openDishEditor(dish?: Dish) {
    if (dish) {
      setSelectedDishId(dish.id);
      setIsCreatingDish(false);
      setDishForm(createDishFormValues(dish));
    } else {
      resetDishEditor();
    }

    if (isMobile) {
      setDishDrawerOpen(true);
    }
  }

  function submitDish() {
    const dish = buildDishFromForm(dishForm);
    if (!dish.name) {
      toast.error("请先填写菜名。");
      return;
    }

    dispatch({ type: "dish/upsert", dish });
    setSelectedDishId(dish.id);
    setIsCreatingDish(false);
    setDishForm(createDishFormValues(dish));
    if (jsonDishId === dish.id) {
      setJsonEditorValue(JSON.stringify(dish, null, 2));
    }
    toast.success(dishForm.id ? "菜品已更新。" : "菜品已保存。");

    if (isMobile) {
      setDishDrawerOpen(false);
    }
  }

  function deleteDish() {
    if (!activeDish) return;
    if (!window.confirm(`确认删除“${activeDish.name}”吗？相关吃饭记录也会同步清理。`)) return;

    dispatch({ type: "dish/delete", dishId: activeDish.id });
    setDishDrawerOpen(false);
    setJsonEditorValue("");
    setSelectedDishId("");
    setIsCreatingDish(true);
    setDishForm(createEmptyDishForm());
    toast.success("菜品已删除。");
  }

  function handlePriceFieldChange(field: keyof PriceFormValues, value: string) {
    setPriceForm((current) => ({ ...current, [field]: value }));
  }

  function resetPriceEditor() {
    setPriceForm(createEmptyPriceForm());
    setSelectedPriceId("");
    setIsCreatingPrice(true);
  }

  function openPriceEditor(price?: Price) {
    if (price) {
      setSelectedPriceId(price.id);
      setIsCreatingPrice(false);
      setPriceForm(createPriceFormValues(price));
    } else {
      resetPriceEditor();
    }

    if (isMobile) {
      setPriceDrawerOpen(true);
    }
  }

  function submitPrice() {
    const price = buildPriceFromForm(priceForm);
    if (!price.name) {
      toast.error("请先填写原料名称。");
      return;
    }

    dispatch({ type: "price/upsert", price });
    setSelectedPriceId(price.id);
    setIsCreatingPrice(false);
    setPriceForm(createPriceFormValues(price));
    toast.success(priceForm.id ? "菜价已更新。" : "菜价已保存。");

    if (isMobile) {
      setPriceDrawerOpen(false);
    }
  }

  function deletePrice() {
    if (!activePrice) return;
    if (!window.confirm(`确认删除“${activePrice.name}”的斤价吗？`)) return;

    dispatch({ type: "price/delete", priceId: activePrice.id });
    setPriceDrawerOpen(false);
    setSelectedPriceId("");
    setIsCreatingPrice(true);
    setPriceForm(createEmptyPriceForm());
    toast.success("菜价已删除。");
  }

  function addLogEntry(date: string, dishId: string) {
    if (!dishId) {
      toast.error("请先选择菜品。");
      return;
    }

    dispatch({ type: "log/add-dish", date, dishId });
    toast.success("已写入吃饭记录。");
  }

  function removeLogEntry(date: string, dishId: string) {
    dispatch({ type: "log/remove-dish", date, dishId });
    toast.success("已移除记录。");
  }

  async function handleDishImport(file: File) {
    const payload = parseJsonText(await file.text());
    const { dishes, skippedCount } = prepareDishImport(payload, state.dishes.length);
    if (!dishes.length) {
      throw new Error("empty");
    }

    dispatch({ type: "state/merge-dishes", dishes });
    setJsonEditorValue("");
    toast.success(`导入完成：${dishes.length} 道菜，跳过 ${skippedCount} 条无效数据。`);
  }

  async function handlePriceImport(file: File) {
    const payload = parseJsonText(await file.text());
    const { prices, skippedCount } = preparePriceImport(payload);
    if (!prices.length) {
      throw new Error("empty");
    }

    dispatch({ type: "state/merge-prices", prices });
    toast.success(`菜价导入完成：${prices.length} 条，跳过 ${skippedCount} 条无效数据。`);
  }

  async function handleBackupImport(file: File) {
    const payload = parseJsonText(await file.text());
    const nextState = normalizeFullBackupPayload(payload);
    if (!nextState) {
      throw new Error("invalid");
    }

    dispatch({ type: "state/replace", state: nextState });
    setJsonEditorValue("");
    setDishForm(nextState.dishes[0] ? createDishFormValues(nextState.dishes[0]) : createEmptyDishForm());
    setPriceForm(nextState.prices[0] ? createPriceFormValues(nextState.prices[0]) : createEmptyPriceForm());
    setSelectedDishId(nextState.dishes[0]?.id ?? "");
    setSelectedPriceId(nextState.prices[0]?.id ?? "");
    setIsCreatingDish(nextState.dishes.length === 0);
    setIsCreatingPrice(nextState.prices.length === 0);
    setTodayDishId(nextState.dishes[0]?.id ?? "");
    setLogDishId(nextState.dishes[0]?.id ?? "");
    setJsonDishId(nextState.dishes[0]?.id ?? "");
    toast.success("完整备份已导入。");
  }

  async function handleFileChange(
    event: ChangeEvent<HTMLInputElement>,
    handler: (file: File) => Promise<void>,
    errorMessage: string,
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      await handler(file);
    } catch {
      toast.error(errorMessage);
    }
  }

  function exportAllData() {
    createDownload(`cook-data-${todayStr}.json`, {
      dishes: state.dishes,
      logs: state.logs,
      prices: state.prices,
    });
    toast.success("完整备份已导出。");
  }

  function clearAllData() {
    if (!window.confirm("确认清空所有菜品、记录和菜价吗？此操作不可恢复。")) return;

    dispatch({ type: "state/clear" });
    setJsonEditorValue("");
    resetDishEditor();
    resetPriceEditor();
    setTodayDishId("");
    setLogDishId("");
    setJsonDishId("");
    toast.success("数据已清空。");
  }

  function loadSelectedDishJson() {
    const dish = getDishById(state.dishes, jsonDishId);
    if (!dish) {
      toast.error("请先选择一个菜品。");
      return;
    }
    setJsonEditorValue(JSON.stringify(dish, null, 2));
  }

  function saveDishJson() {
    if (!jsonDishId) {
      toast.error("请先选择一个菜品。");
      return;
    }

    try {
      const parsed = parseJsonText(jsonEditorValue || "{}");
      const sanitized = sanitizeDish({ ...(parsed as Record<string, unknown>), id: jsonDishId }, jsonDishId);
      if (!sanitized) {
        throw new Error("invalid");
      }

      sanitized.id = jsonDishId;
      dispatch({ type: "dish/upsert", dish: sanitized });
      if (selectedDishId === jsonDishId) {
        setDishForm(createDishFormValues(sanitized));
        setIsCreatingDish(false);
      }
      setJsonEditorValue(JSON.stringify(sanitized, null, 2));
      toast.success("菜品 JSON 已保存。");
    } catch {
      toast.error("保存失败，请检查 JSON 格式和菜名字段。");
    }
  }

  function jumpToDish(dish: Dish) {
    navigateTab("dishes");
    openDishEditor(dish);
  }

  function renderLogChips(log?: MealLog) {
    if (!log || !log.dishIds.length) {
      return <p className="text-sm text-muted-text">还没有记录。</p>;
    }

    return (
      <div className="flex flex-wrap gap-2">
        {log.dishIds.map((dishId) => {
          const dish = getDishById(state.dishes, dishId);
          if (!dish) return null;

          return (
            <button
              key={`${log.date}-${dishId}`}
              type="button"
              onClick={() => removeLogEntry(log.date, dishId)}
              className="inline-flex items-center gap-2 rounded-pill border border-line/70 bg-surface-muted px-3 py-2 text-sm text-primary-text transition hover:border-danger/40 hover:bg-danger/10 hover:text-danger"
            >
              <span>{dish.name}</span>
              <span className="text-xs text-soft-text">移除</span>
            </button>
          );
        })}
      </div>
    );
  }

  function renderRecommendationCard(cardRecommendation: RecommendationResult | null) {
    if (!cardRecommendation) {
      return (
        <EmptyState
          compact
          title="还没有菜品"
          description="先去“菜品”里录入几道常做的菜，系统才能根据冷却规则给你推荐今天吃什么。"
          actions={
            <Button onClick={() => navigateTab("dishes")} icon={ArrowRight}>
              去录入菜品
            </Button>
          }
        />
      );
    }

    const daysSince = getDaysSinceLastCooked(cardRecommendation.dish.id, todayStr, lastMap);

    return (
      <Surface className="rounded-panel" padding="lg">
        <div className="space-y-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="space-y-3">
              <Badge tone={cardRecommendation.remaining === 0 ? "success" : "warning"}>
                {cardRecommendation.remaining === 0 ? "可立即安排" : `冷却剩余 ${cardRecommendation.remaining} 天`}
              </Badge>
              <div className="space-y-2">
                <h3 className="font-brand text-3xl text-primary-text">{cardRecommendation.dish.name}</h3>
                <p className="max-w-2xl text-sm leading-7 text-muted-text">
                  按当前记录排序后最优先的菜。先比冷却剩余天数，再比上次食用日期。
                </p>
              </div>
            </div>
            <div className="grid min-w-[220px] gap-2 sm:grid-cols-2 md:grid-cols-1">
              <Badge tone="muted" className="justify-center">
                <Clock3 className="mr-2 h-3.5 w-3.5" />
                {formatCookTime(cardRecommendation.dish.cookTime)}
              </Badge>
              <Badge tone="accent" className="justify-center">
                <Wallet className="mr-2 h-3.5 w-3.5" />
                {formatCurrency(totalDishCost(cardRecommendation.dish, priceMap))}
              </Badge>
              <Badge tone="warning" className="justify-center">
                <Flame className="mr-2 h-3.5 w-3.5" />
                厌倦度 {formatFatigueDays(cardRecommendation.dish.fatigueDays)}
              </Badge>
              <Badge tone="info" className="justify-center">
                {daysSince === null ? "还没吃过" : `${daysSince} 天前吃过`}
              </Badge>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Surface className="rounded-card" variant="muted" padding="sm">
              <h4 className="font-semibold text-primary-text">必需原料</h4>
              <p className="mt-3 text-sm leading-7 text-muted-text">{getRequiredIngredientText(cardRecommendation.dish, priceMap)}</p>
            </Surface>
            <Surface className="rounded-card" variant="muted" padding="sm">
              <h4 className="font-semibold text-primary-text">非必需原料</h4>
              <p className="mt-3 text-sm leading-7 text-muted-text">{getOptionalIngredientText(cardRecommendation.dish, priceMap)}</p>
            </Surface>
          </div>

          <Surface className="rounded-card" variant="muted" padding="sm">
            <h4 className="font-semibold text-primary-text">步骤预览</h4>
            <div className="mt-3 flex flex-wrap gap-2">
              {cardRecommendation.dish.steps.length ? (
                cardRecommendation.dish.steps.map((step, index) => (
                  <div
                    key={`${cardRecommendation.dish.id}-step-${index}`}
                    className="rounded-card border border-line/60 bg-surface px-3 py-2 text-sm text-muted-text"
                  >
                    {index + 1}. {step}
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-text">暂无流程说明。</p>
              )}
            </div>
          </Surface>

          <div className="flex flex-col gap-3 md:flex-row">
            <Button className="md:w-auto" onClick={() => addLogEntry(todayStr, cardRecommendation.dish.id)}>
              今天就吃
            </Button>
            <Button variant="ghost" className="md:w-auto" onClick={() => jumpToDish(cardRecommendation.dish)}>
              查看菜谱
            </Button>
          </div>
        </div>
      </Surface>
    );
  }

  function renderDishDetail(dish: Dish | null) {
    if (!dish) {
      return (
        <Callout
          title="还没有选中菜品"
          description="左侧点一张菜品卡，或者直接新建一条菜品记录。"
          tone="info"
        />
      );
    }

    const resolvedIngredients = resolveDishIngredients(dish, priceMap);
    const daysSince = getDaysSinceLastCooked(dish.id, todayStr, lastMap);
    const cooldown = cooldownRemaining(dish, todayStr, lastMap);

    return (
      <Surface className="rounded-panel" padding="md">
        <div className="space-y-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div className="space-y-2">
              <h3 className="font-brand text-2xl text-primary-text">{dish.name}</h3>
              <p className="text-sm leading-7 text-muted-text">
                {dish.steps.length ? `共 ${dish.steps.length} 步` : "暂无步骤"}，可直接用于今天推荐和未来排期。
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge tone="muted">{formatCookTime(dish.cookTime)}</Badge>
              <Badge tone="accent">{formatCurrency(totalDishCost(dish, priceMap))}</Badge>
              <Badge tone={cooldown === 0 ? "success" : "warning"}>
                {cooldown === 0 ? "现在可推荐" : `冷却剩余 ${cooldown} 天`}
              </Badge>
              <Badge tone="info">{daysSince === null ? "未记录过" : `${daysSince} 天前吃过`}</Badge>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Surface className="rounded-card" variant="muted" padding="sm">
              <h4 className="font-semibold text-primary-text">原料清单</h4>
              <div className="mt-3 space-y-2">
                {resolvedIngredients.length ? (
                  resolvedIngredients.map((ingredient, index) => (
                    <div
                      key={`${dish.id}-ingredient-${index}`}
                      className="flex items-center justify-between gap-3 rounded-card border border-line/60 bg-surface px-3 py-2 text-sm"
                    >
                      <div>
                        <span className="font-medium text-primary-text">{ingredient.name}</span>
                        <span className="ml-2 text-muted-text">{ingredient.grams ? `${ingredient.grams}g` : "克数未填"}</span>
                      </div>
                      <div className="text-right">
                        <div className="text-primary-text">{ingredient.priceLabel || "未设置"}</div>
                        <div className="text-xs text-soft-text">{ingredient.required ? "必需原料" : "非必需原料"}</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-text">暂未录入原料。</p>
                )}
              </div>
            </Surface>
            <Surface className="rounded-card" variant="muted" padding="sm">
              <h4 className="font-semibold text-primary-text">烹饪流程</h4>
              <div className="mt-3 space-y-2">
                {dish.steps.length ? (
                  dish.steps.map((step, index) => (
                    <div
                      key={`${dish.id}-detail-step-${index}`}
                      className="rounded-card border border-line/60 bg-surface px-3 py-3 text-sm leading-7 text-muted-text"
                    >
                      <span className="font-semibold text-primary-text">{index + 1}.</span> {step}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-text">还没有录入做法。</p>
                )}
              </div>
            </Surface>
          </div>

          <div className="flex flex-col gap-3 md:flex-row">
            <Button onClick={() => addLogEntry(todayStr, dish.id)}>记为今天吃过</Button>
            <Button
              variant="ghost"
              className="border-danger/25 text-danger hover:border-danger/40 hover:bg-danger/10 hover:text-danger"
              onClick={deleteDish}
            >
              删除菜品
            </Button>
          </div>
        </div>
      </Surface>
    );
  }

  function renderPriceDetail(price: Price | null) {
    if (!price) {
      return (
        <Callout
          title="还没有选中价格项"
          description="左侧点一条原料价格，或者直接新建一条斤价记录。"
          tone="info"
        />
      );
    }

    const usedBy = sortedDishes.filter((dish) =>
      dish.ingredients.some((ingredient) => ingredient.required && ingredient.name.trim().toLowerCase() === price.name.trim().toLowerCase()),
    );

    return (
      <Surface className="rounded-panel" padding="md">
        <div className="space-y-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div className="space-y-2">
              <h3 className="font-brand text-2xl text-primary-text">{price.name}</h3>
              <p className="text-sm leading-7 text-muted-text">
                当前斤价会自动映射到所有同名必需原料。已有 {usedBy.length} 道菜正在使用它。
              </p>
            </div>
            <Badge tone="accent">{formatCurrency(price.pricePer500)} / 500g</Badge>
          </div>

          <Surface className="rounded-card" variant="muted" padding="sm">
            <h4 className="font-semibold text-primary-text">关联菜品</h4>
            <div className="mt-3 flex flex-wrap gap-2">
              {usedBy.length ? (
                usedBy.map((dish) => (
                  <button
                    key={`${price.id}-${dish.id}`}
                    type="button"
                    onClick={() => jumpToDish(dish)}
                    className="rounded-pill border border-line/70 bg-surface px-3 py-2 text-sm text-primary-text transition hover:border-primary/35 hover:bg-primary-soft/80 hover:text-primary-strong"
                  >
                    {dish.name}
                  </button>
                ))
              ) : (
                <p className="text-sm text-muted-text">当前还没有菜品引用这个原料。</p>
              )}
            </div>
          </Surface>

          <Button
            variant="ghost"
            className="w-full border-danger/25 text-danger hover:border-danger/40 hover:bg-danger/10 hover:text-danger md:w-auto"
            onClick={deletePrice}
          >
            删除菜价
          </Button>
        </div>
      </Surface>
    );
  }

  function renderPlanList(days: number, startDate: string, plan: ReturnType<typeof generatePlan>) {
    if (!plan.length) {
      return (
        <EmptyState
          compact
          title="还没有可排期的菜品"
          description="先录入菜品和菜价，再回来生成计划。"
          actions={
            <Button variant="secondary" onClick={() => navigateTab("dishes")}>
              去录入菜品
            </Button>
          }
        />
      );
    }

    return (
      <div className="space-y-3">
        <Callout
          title={`从 ${formatDateCn(startDate)} 开始连续安排 ${days} 天`}
          description="每天会把已选菜写入虚拟日志，再继续往后推，所以结果会考虑前一天刚刚吃过什么。"
          tone="info"
        />
        {plan.map((item) => (
          <Surface key={`${item.date}-${item.dish.id}`} className="rounded-card" variant="muted" padding="sm">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="space-y-1">
                <p className="text-sm text-soft-text">{formatDateCn(item.date)}</p>
                <h4 className="font-semibold text-primary-text">{item.dish.name}</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge tone={item.remaining === 0 ? "success" : "warning"}>
                  {item.remaining === 0 ? "可安排" : `冷却剩余 ${item.remaining} 天`}
                </Badge>
                <Badge tone="accent">{formatCurrency(totalDishCost(item.dish, priceMap))}</Badge>
              </div>
            </div>
          </Surface>
        ))}
      </div>
    );
  }

  function renderTodayTab() {
    return (
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_360px]">
        <div className="space-y-6">
          {renderRecommendationCard(recommendation)}

          <Surface className="rounded-panel" padding="md">
            <div className="space-y-5">
              <SectionTitle
                eyebrow="Today Log"
                title="今日记录"
                subtitle="快速补一条今天吃过的菜，点已有记录可直接移除。"
                actions={
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <select
                      className={cn(nativeInputClassName, "min-w-[200px]")}
                      value={todayDishId}
                      disabled={!state.dishes.length}
                      onChange={(event) => setTodayDishId(event.target.value)}
                    >
                      {!state.dishes.length ? <option value="">请先录入菜品</option> : null}
                      {sortedDishes.map((dish) => (
                        <option key={dish.id} value={dish.id}>
                          {dish.name}
                        </option>
                      ))}
                    </select>
                    <Button onClick={() => addLogEntry(todayStr, todayDishId)}>添加</Button>
                  </div>
                }
              />
              {renderLogChips(todayLog)}
            </div>
          </Surface>
        </div>

        <div className="space-y-6">
          <Surface className="rounded-panel" padding="md">
            <div className="space-y-5">
              <SectionTitle eyebrow="History" title="按日期补录" subtitle="补记某一天吃了什么，适合回填最近几天的实际菜单。" />
              <div className="grid gap-3">
                <input
                  className={nativeInputClassName}
                  type="date"
                  value={logDate}
                  onChange={(event) => setLogDate(event.target.value)}
                />
                <select
                  className={nativeInputClassName}
                  value={logDishId}
                  disabled={!state.dishes.length}
                  onChange={(event) => setLogDishId(event.target.value)}
                >
                  {!state.dishes.length ? <option value="">请先录入菜品</option> : null}
                  {sortedDishes.map((dish) => (
                    <option key={dish.id} value={dish.id}>
                      {dish.name}
                    </option>
                  ))}
                </select>
                <Button onClick={() => addLogEntry(logDate, logDishId)}>添加到这一天</Button>
              </div>
              <div className="space-y-3">
                <p className="text-sm font-semibold text-primary-text">{formatDateCn(logDate)} 的记录</p>
                {renderLogChips(selectedLog)}
              </div>
            </div>
          </Surface>

          <Callout
            title="推荐规则保持原逻辑"
            description="先比冷却剩余天数，再比最近食用日期。只要你持续记录，今天推荐和未来计划都会更贴近真实习惯。"
            tone="primary"
          />
        </div>
      </div>
    );
  }

  function renderDishesTab() {
    const editor = (
      <DishEditor
        title={activeDish ? `编辑：${activeDish.name}` : "新增菜品"}
        description="保存后立即进入推荐与计划算法；删除会同步移除相关吃饭记录中的引用。"
        values={dishForm}
        submitLabel={activeDish ? "保存修改" : "保存菜品"}
        onFieldChange={handleDishFieldChange}
        onIngredientChange={handleDishIngredientChange}
        onAddIngredient={handleDishIngredientAdd}
        onRemoveIngredient={handleDishIngredientRemove}
        onReset={resetDishEditor}
        onSubmit={submitDish}
        footerAction={
          activeDish ? (
            <Button
              variant="ghost"
              className="border-danger/25 text-danger hover:border-danger/40 hover:bg-danger/10 hover:text-danger"
              onClick={deleteDish}
            >
              删除菜品
            </Button>
          ) : null
        }
      />
    );

    return (
      <>
        <div className={cn("grid gap-6", isMobile ? "" : "xl:grid-cols-[minmax(360px,0.9fr)_minmax(0,1.1fr)]")}>
          <Surface className="rounded-panel" padding="md">
            <div className="space-y-5">
              <SectionTitle
                eyebrow="Dish Book"
                title="菜品列表"
                subtitle="列表展示摘要，点进去看详细原料与流程。"
                actions={
                  <Button icon={Plus} onClick={() => openDishEditor()}>
                    新增菜品
                  </Button>
                }
              />

              {sortedDishes.length ? (
                <div className="space-y-3">
                  {sortedDishes.map((dish) => {
                    const cooldown = cooldownRemaining(dish, todayStr, lastMap);
                    const isActive = !isCreatingDish && selectedDishId === dish.id;
                    return (
                      <button
                        key={dish.id}
                        type="button"
                        onClick={() => openDishEditor(dish)}
                        className={cn(
                          "w-full rounded-card border px-4 py-4 text-left transition",
                          isActive
                            ? "border-primary/35 bg-primary-soft/70 shadow-surface"
                            : "border-line/70 bg-surface hover:border-primary/25 hover:bg-surface-muted/90",
                        )}
                      >
                        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                          <div className="space-y-2">
                            <h4 className="font-semibold text-primary-text">{dish.name}</h4>
                            <p className="text-sm text-muted-text">
                              {formatCookTime(dish.cookTime)} · 原料成本 {formatCurrency(totalDishCost(dish, priceMap))}
                            </p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <Badge tone={cooldown === 0 ? "success" : "warning"}>
                              {cooldown === 0 ? "可推荐" : `冷却 ${cooldown} 天`}
                            </Badge>
                            <Badge tone="muted">{dish.ingredients.length} 项原料</Badge>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <EmptyState
                  compact
                  title="菜谱还是空的"
                  description="先录入几道常做菜，今天推荐和菜单计划才会开始工作。"
                  actions={
                    <Button onClick={() => openDishEditor()} icon={Plus}>
                      新建第一道菜
                    </Button>
                  }
                />
              )}
            </div>
          </Surface>

          {!isMobile ? (
            <div className="space-y-6">
              {renderDishDetail(activeDish)}
              {editor}
            </div>
          ) : null}
        </div>

        <Drawer
          open={isMobile && dishDrawerOpen}
          onClose={() => setDishDrawerOpen(false)}
          width="100%"
          title={activeDish ? activeDish.name : "新增菜品"}
        >
          <div className="space-y-6 pb-8">
            {renderDishDetail(activeDish)}
            {editor}
          </div>
        </Drawer>
      </>
    );
  }

  function renderPlanTab() {
    return (
      <div className="space-y-6">
        <Callout
          title="计划算法沿用旧版语义"
          description="周计划和月计划都从你指定的日期开始，逐天根据虚拟日志重新排序候选菜。"
          tone="info"
        />

        <div className="grid gap-6 xl:grid-cols-2">
          <Surface className="rounded-panel" padding="md">
            <div className="space-y-5">
              <SectionTitle eyebrow="7 Days" title="每周菜单" subtitle="默认从今天开始，连续安排 7 天。" />
              <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <input
                  className={nativeInputClassName}
                  type="date"
                  value={weekDraftDate}
                  onChange={(event) => setWeekDraftDate(event.target.value)}
                />
                <Button onClick={() => setWeekStartDate(weekDraftDate)}>生成</Button>
              </div>
              {renderPlanList(7, weekStartDate, weekPlan)}
            </div>
          </Surface>

          <Surface className="rounded-panel" padding="md">
            <div className="space-y-5">
              <SectionTitle eyebrow="30 Days" title="每月菜单" subtitle="适合提前看一个月的大致轮换节奏。" />
              <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                <input
                  className={nativeInputClassName}
                  type="date"
                  value={monthDraftDate}
                  onChange={(event) => setMonthDraftDate(event.target.value)}
                />
                <Button onClick={() => setMonthStartDate(monthDraftDate)}>生成</Button>
              </div>
              {renderPlanList(30, monthStartDate, monthPlan)}
            </div>
          </Surface>
        </div>
      </div>
    );
  }

  function renderPricesTab() {
    const editor = (
      <PriceEditor
        title={activePrice ? `编辑：${activePrice.name}` : "新增菜价"}
        description="价格按每斤（500g）录入；同名必需原料会自动吃到这条斤价。"
        values={priceForm}
        submitLabel={activePrice ? "保存修改" : "保存菜价"}
        onFieldChange={handlePriceFieldChange}
        onReset={resetPriceEditor}
        onSubmit={submitPrice}
        footerAction={
          activePrice ? (
            <Button
              variant="ghost"
              className="border-danger/25 text-danger hover:border-danger/40 hover:bg-danger/10 hover:text-danger"
              onClick={deletePrice}
            >
              删除菜价
            </Button>
          ) : null
        }
      />
    );

    return (
      <>
        <div className={cn("grid gap-6", isMobile ? "" : "xl:grid-cols-[minmax(360px,0.9fr)_minmax(0,1.1fr)]")}>
          <Surface className="rounded-panel" padding="md">
            <div className="space-y-5">
              <SectionTitle
                eyebrow="Ingredient Cost"
                title="原料价格表"
                subtitle="维护基础斤价，所有引用它的必需原料会自动更新成本。"
                actions={
                  <Button icon={Plus} onClick={() => openPriceEditor()}>
                    新增菜价
                  </Button>
                }
              />

              {sortedPrices.length ? (
                <div className="space-y-3">
                  {sortedPrices.map((price) => {
                    const isActive = !isCreatingPrice && selectedPriceId === price.id;
                    const usageCount = getPriceUsageCount(state.dishes, price);

                    return (
                      <button
                        key={price.id}
                        type="button"
                        onClick={() => openPriceEditor(price)}
                        className={cn(
                          "w-full rounded-card border px-4 py-4 text-left transition",
                          isActive
                            ? "border-primary/35 bg-primary-soft/70 shadow-surface"
                            : "border-line/70 bg-surface hover:border-primary/25 hover:bg-surface-muted/90",
                        )}
                      >
                        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                          <div className="space-y-2">
                            <h4 className="font-semibold text-primary-text">{price.name}</h4>
                            <p className="text-sm text-muted-text">{formatCurrency(price.pricePer500)} / 500g</p>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <Badge tone="accent">{usageCount} 道菜在用</Badge>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <EmptyState
                  compact
                  title="还没有价格表"
                  description="录入斤价后，菜品卡里的成本估算会立刻更准确。"
                  actions={
                    <Button onClick={() => openPriceEditor()} icon={Plus}>
                      先录一条斤价
                    </Button>
                  }
                />
              )}
            </div>
          </Surface>

          {!isMobile ? (
            <div className="space-y-6">
              {renderPriceDetail(activePrice)}
              {editor}
            </div>
          ) : null}
        </div>

        <Drawer
          open={isMobile && priceDrawerOpen}
          onClose={() => setPriceDrawerOpen(false)}
          width="100%"
          title={activePrice ? activePrice.name : "新增菜价"}
        >
          <div className="space-y-6 pb-8">
            {renderPriceDetail(activePrice)}
            {editor}
          </div>
        </Drawer>
      </>
    );
  }

  function renderSettingsTab() {
    return (
      <div className="space-y-6">
        <div className="grid gap-6 xl:grid-cols-3">
          <Surface className="rounded-panel" padding="md">
            <div className="space-y-5">
              <SectionTitle
                eyebrow="Theme"
                title="主题切换"
                subtitle="只切换现有 rainforest / neutral，不引入额外主题。"
              />
              <div className="space-y-3">
                {(Object.keys(themeMeta) as Array<keyof typeof themeMeta>).map((theme) => {
                  const active = themeName === theme;

                  return (
                    <button
                      key={theme}
                      type="button"
                      onClick={() => setTheme?.(theme)}
                      className={cn(
                        "w-full rounded-card border px-4 py-4 text-left transition",
                        active
                          ? "border-primary/35 bg-primary-soft/80 shadow-surface"
                          : "border-line/70 bg-surface hover:border-primary/25 hover:bg-surface-muted/90",
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Palette className="h-4 w-4 text-primary" />
                            <p className="font-semibold text-primary-text">{themeMeta[theme].label}</p>
                          </div>
                          <p className="text-sm leading-6 text-muted-text">{themeMeta[theme].description}</p>
                        </div>
                        <Badge tone={active ? "primary" : "muted"}>{active ? "当前主题" : "可切换"}</Badge>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </Surface>

          <Surface className="rounded-panel" padding="md">
            <div className="space-y-5">
              <SectionTitle eyebrow="Import" title="导入清单" subtitle="分别导入菜品、菜价或完整备份。" />
              <div className="grid gap-3 md:grid-cols-3">
                <Button variant="secondary" icon={Upload} onClick={() => dishImportInputRef.current?.click()}>
                  导入菜品
                </Button>
                <Button variant="secondary" icon={Upload} onClick={() => priceImportInputRef.current?.click()}>
                  导入菜价
                </Button>
                <Button variant="secondary" icon={Upload} onClick={() => fullBackupInputRef.current?.click()}>
                  导入备份
                </Button>
              </div>
              <Callout
                title="兼容旧 JSON"
                description="支持完整备份 { dishes, logs, prices }，也支持单独 dishes、单独 prices、价格数组，以及旧中文字段名。"
                tone="info"
              />
              <input
                ref={dishImportInputRef}
                hidden
                type="file"
                accept="application/json,.json"
                onChange={(event) => handleFileChange(event, handleDishImport, "菜品导入失败，请检查 JSON 格式。")}
              />
              <input
                ref={priceImportInputRef}
                hidden
                type="file"
                accept="application/json,.json"
                onChange={(event) => handleFileChange(event, handlePriceImport, "菜价导入失败，请检查 JSON 格式。")}
              />
              <input
                ref={fullBackupInputRef}
                hidden
                type="file"
                accept="application/json,.json"
                onChange={(event) => handleFileChange(event, handleBackupImport, "完整备份导入失败，请检查文件结构。")}
              />
            </div>
          </Surface>

          <Surface className="rounded-panel" padding="md">
            <div className="space-y-5">
              <SectionTitle eyebrow="Data" title="数据管理" subtitle="导出完整备份，或者清空当前浏览器中的全部 cook 数据。" />
              <div className="grid gap-3 md:grid-cols-2">
                <Button icon={Download} onClick={exportAllData}>
                  导出完整备份
                </Button>
                <Button
                  variant="ghost"
                  className="border-danger/25 text-danger hover:border-danger/40 hover:bg-danger/10 hover:text-danger"
                  icon={Trash2}
                  onClick={clearAllData}
                >
                  清空所有数据
                </Button>
              </div>
              <Callout
                title="当前仍然是纯前端本地版"
                description="数据保存在浏览器 localStorage，换设备或清理缓存后不会自动同步。"
                tone="warning"
              />
            </div>
          </Surface>
        </div>

        <Surface className="rounded-panel" padding="md">
          <div className="space-y-5">
            <SectionTitle eyebrow="JSON Editor" title="菜品 JSON 编辑" subtitle="仅针对单个菜品，适合做导入后的快速修正。" />
            <div className="grid gap-3 md:grid-cols-[260px_auto_auto]">
              <select
                className={nativeInputClassName}
                value={jsonDishId}
                disabled={!state.dishes.length}
                onChange={(event) => setJsonDishId(event.target.value)}
              >
                {!state.dishes.length ? <option value="">请先录入菜品</option> : null}
                {sortedDishes.map((dish) => (
                  <option key={dish.id} value={dish.id}>
                    {dish.name}
                  </option>
                ))}
              </select>
              <Button variant="secondary" onClick={loadSelectedDishJson}>
                载入菜品
              </Button>
              <Button onClick={saveDishJson}>保存修改</Button>
            </div>
            <textarea
              className="min-h-[320px] w-full rounded-panel border border-line/70 bg-surface px-4 py-4 font-mono text-sm text-primary-text shadow-inset outline-none transition placeholder:text-soft-text focus:border-primary/35 focus:ring-2 focus:ring-primary/15"
              value={jsonEditorValue}
              placeholder="先选择菜品，再点击“载入菜品”"
              onChange={(event) => setJsonEditorValue(event.target.value)}
            />
          </div>
        </Surface>
      </div>
    );
  }

  function renderTabContent() {
    if (activeTab === "today") return renderTodayTab();
    if (activeTab === "dishes") return renderDishesTab();
    if (activeTab === "plan") return renderPlanTab();
    if (activeTab === "prices") return renderPricesTab();
    return renderSettingsTab();
  }

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[320px] bg-[radial-gradient(circle_at_top,rgba(217,136,82,0.18),transparent_55%)]" />
      <div className="mx-auto max-w-wide px-4 pb-28 pt-6 md:px-8 md:pb-12 md:pt-8">
        <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
          <aside className="hidden xl:block">
            <div className="sticky top-6 space-y-6">
              <Surface className="rounded-panel" padding="md">
                <div className="space-y-6">
                  <div className="space-y-3">
                    <Badge tone="accent">Cook Workspace</Badge>
                    <div className="space-y-2">
                      <h1 className="font-brand text-4xl text-primary-text">做饭助手</h1>
                      <p className="text-sm leading-7 text-muted-text">
                        一套本地优先的菜单工作台：今天吃什么、轮换多快、原料成本多少，都在这里。
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {COOK_TABS.map((tab) => {
                      const meta = tabMeta[tab];
                      const Icon = meta.icon;
                      const active = activeTab === tab;

                      return (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => navigateTab(tab)}
                          className={cn(
                            "flex w-full items-start gap-3 rounded-card border px-4 py-4 text-left transition",
                            active
                              ? "border-primary/30 bg-primary-soft/80 shadow-surface"
                              : "border-line/60 bg-surface/75 hover:border-primary/20 hover:bg-surface-muted/85",
                          )}
                        >
                          <div className="mt-0.5 rounded-pill bg-surface px-2 py-2 text-primary shadow-surface">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="space-y-1">
                            <p className="font-semibold text-primary-text">{meta.label}</p>
                            <p className="text-sm leading-6 text-muted-text">{meta.description}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                </div>
              </Surface>
            </div>
          </aside>

          <main className="space-y-6">
            <Surface className="rounded-panel" padding="lg">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="space-y-4">
                  <Badge tone="primary">{formatDateCn(todayStr)}</Badge>
                  <div className="space-y-3">
                    <h2 className="font-brand text-[clamp(2.6rem,5vw,4.8rem)] leading-none text-primary-text">
                      {activeMeta.label}
                    </h2>
                    <p className="max-w-3xl text-base leading-8 text-muted-text">{activeMeta.description}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button
                    variant="secondary"
                    icon={Plus}
                    onClick={() => {
                      navigateTab("dishes");
                      openDishEditor();
                    }}
                  >
                    新增菜品
                  </Button>
                  <Button variant="ghost" icon={Download} onClick={exportAllData}>
                    导出备份
                  </Button>
                </div>
              </div>
            </Surface>

            <div className="grid gap-4 lg:grid-cols-4">
              <StatCard label="菜品总数" value={String(state.dishes.length)} detail="直接参与推荐和计划" icon={ChefHat} />
              <StatCard label="记录总数" value={String(totalMeals)} detail="所有吃饭记录会影响排序" icon={BookOpen} />
              <StatCard
                label="今日推荐"
                value={recommendation ? recommendation.dish.name : "待录入"}
                detail={recommendation ? formatCurrency(totalDishCost(recommendation.dish, priceMap)) : "先录入菜品"}
                icon={Sparkles}
              />
              <StatCard label="价格条目" value={String(state.prices.length)} detail="用于必需原料成本换算" icon={Scale} />
            </div>

            {renderTabContent()}
          </main>
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line/70 bg-surface/95 px-3 py-2 backdrop-blur xl:hidden">
        <div className="grid grid-cols-5 gap-2">
          {COOK_TABS.map((tab) => {
            const meta = tabMeta[tab];
            const Icon = meta.icon;
            const active = activeTab === tab;

            return (
              <button
                key={tab}
                type="button"
                onClick={() => navigateTab(tab)}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-card px-2 py-2 text-xs transition",
                  active ? "bg-primary-soft text-primary-strong" : "text-muted-text hover:bg-surface-muted",
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
