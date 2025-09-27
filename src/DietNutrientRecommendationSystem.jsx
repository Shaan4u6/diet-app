import React, { useState, useMemo } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";
import './App.css';

// Default export React component previewable in canvas
export default function DietNutrientRecommendationSystem() {
  const [form, setForm] = useState({
    name: "",
    age: 25,
    sex: "female",
    heightCm: 160,
    weightKg: 66.45,
    activity: "moderate",
    prakriti: "Vata",
    goal: "maintain",
  });

  const activityFactor = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
  };

  const prakritiGuidance = {
    Vata: {
      description:
        "Warm, grounding, nourishing foods. Favor cooked, oily, and warming meals; avoid cold/raw and very dry foods.",
      tastes: ["sweet", "sour", "salty"],
      avoid: ["cold/raw", "light/dry"],
    },
    Pitta: {
      description:
        "Cooling, less spicy foods. Favor sweet, bitter and astringent tastes; avoid very spicy, sour or fried foods.",
      tastes: ["sweet", "bitter", "astringent"],
      avoid: ["spicy", "too much sour"],
    },
    Kapha: {
      description:
        "Light, warming and stimulating foods. Favor pungent, bitter and astringent tastes; avoid heavy, oily, and cold foods.",
      tastes: ["pungent", "bitter", "astringent"],
      avoid: ["heavy/oily", "cold"],
    },
  };

  const onChange = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const results = useMemo(() => {
    // BMR (Mifflin-St Jeor)
    const height = Number(form.heightCm);
    const weight = Number(form.weightKg);
    const age = Number(form.age);
    let bmr = 10 * weight + 6.25 * height - 5 * age + (form.sex === "male" ? 5 : -161);

    const tdee = Math.round(bmr * activityFactor[form.activity]);

    // Goal adjustment
    let calorieGoal = tdee;
    if (form.goal === "lose") calorieGoal = Math.round(tdee - 500);
    if (form.goal === "gain") calorieGoal = Math.round(tdee + 300);

    // Macronutrient split (modify slightly per prakriti)
    let carbPct = 0.5,
      proteinPct = 0.2,
      fatPct = 0.3;

    if (form.prakriti === "Vata") {
      // more grounding: slightly more fats
      fatPct = 0.33;
      carbPct = 0.47;
      proteinPct = 0.2;
    }
    if (form.prakriti === "Pitta") {
      // moderate fat, slightly lower protein if needed
      fatPct = 0.28;
      carbPct = 0.52;
      proteinPct = 0.2;
    }
    if (form.prakriti === "Kapha") {
      // lower carbs
      carbPct = 0.4;
      proteinPct = 0.3;
      fatPct = 0.3;
    }

    const carbsKcal = Math.round(calorieGoal * carbPct);
    const proteinKcal = Math.round(calorieGoal * proteinPct);
    const fatKcal = Math.round(calorieGoal * fatPct);

    const carbsG = Math.round(carbsKcal / 4);
    const proteinG = Math.round(proteinKcal / 4);
    const fatG = Math.round(fatKcal / 9);

    // Simple daily meal plan generator (sample)
    const meals = [
      {
        name: "Breakfast",
        items: ["Warm porridge (oats) with ghee and dates", "Herbal tea"],
      },
      {
        name: "Mid-morning",
        items: ["Fruit (apple/pear)", "Handful of nuts"]
      },
      {
        name: "Lunch",
        items: ["Cooked rice / millet", "Cooked vegetables with mild spices", "Lentil dal"]
      },
      {
        name: "Evening",
        items: ["Light soup or sprout salad", "Cinnamon tea"]
      },
      {
        name: "Dinner",
        items: ["Steamed vegetable khichdi or light curry", "Stewed fruit for dessert"]
      }
    ];

    // Adjust meal items by prakriti (simple heuristics)
    const adjustedMeals = meals.map((m) => ({
      ...m,
      items: m.items.map((it) => {
        if (form.prakriti === "Vata") return it + " — add warm ghee/ginger";
        if (form.prakriti === "Pitta") return it + " — prefer cooling herbs (coriander, coconut)";
        if (form.prakriti === "Kapha") return it + " — add pungent/spicy touch (black pepper, ginger)";
        return it;
      })
    }));

    // Micro-nutrients (very basic illustrative values)
    const micros = [
      { name: "Fiber (g)", value: Math.round(carbsG * 0.08) },
      { name: "Calcium (mg)", value: 800 },
      { name: "Iron (mg)", value: 15 },
      { name: "Vitamin C (mg)", value: 60 }
    ];

    return {
      bmr: Math.round(bmr),
      tdee,
      calorieGoal,
      macro: {
        carbPct: Math.round(carbPct * 100),
        proteinPct: Math.round(proteinPct * 100),
        fatPct: Math.round(fatPct * 100),
        carbsG,
        proteinG,
        fatG,
      },
      meals: adjustedMeals,
      micros,
    };
  }, [form]);

  const pieData = [
    { name: "Carbs", value: results.macro.carbsG },
    { name: "Protein", value: results.macro.proteinG },
    { name: "Fat", value: results.macro.fatG },
  ];

  const COLORS = ["#8884d8", "#82ca9d", "#ffc658"];

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-gray-50 p-6">
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-md p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <h1 className="text-2xl font-semibold mb-4">Diet & Nutrient Recommendation</h1>
          <p className="text-sm text-gray-600 mb-4">Personalized Ayurvedic-based diet chart + nutrient breakdown.</p>

          <div className="space-y-3">
            <label className="block">
              <div className="text-xs text-gray-600">Name</div>
              <input value={form.name} onChange={onChange("name")} className="w-full border rounded p-2" />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label>
                <div className="text-xs text-gray-600">Age</div>
                <input type="number" value={form.age} onChange={onChange("age")} className="w-full border rounded p-2" />
              </label>
              <label>
                <div className="text-xs text-gray-600">Sex</div>
                <select value={form.sex} onChange={onChange("sex")} className="w-full border rounded p-2">
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label>
                <div className="text-xs text-gray-600">Height (cm)</div>
                <input type="number" value={form.heightCm} onChange={onChange("heightCm")} className="w-full border rounded p-2" />
              </label>
              <label>
                <div className="text-xs text-gray-600">Weight (kg)</div>
                <input type="number" value={form.weightKg} onChange={onChange("weightKg")} className="w-full border rounded p-2" />
              </label>
            </div>

            <label>
              <div className="text-xs text-gray-600">Activity Level</div>
              <select value={form.activity} onChange={onChange("activity")} className="w-full border rounded p-2">
                <option value="sedentary">Sedentary</option>
                <option value="light">Light</option>
                <option value="moderate">Moderate</option>
                <option value="active">Active</option>
              </select>
            </label>

            <label>
              <div className="text-xs text-gray-600">Prakriti (Ayurveda)</div>
              <select value={form.prakriti} onChange={onChange("prakriti")} className="w-full border rounded p-2">
                <option>Vata</option>
                <option>Pitta</option>
                <option>Kapha</option>
              </select>
            </label>

            <label>
              <div className="text-xs text-gray-600">Goal</div>
              <select value={form.goal} onChange={onChange("goal")} className="w-full border rounded p-2">
                <option value="maintain">Maintain</option>
                <option value="lose">Lose weight</option>
                <option value="gain">Gain weight</option>
              </select>
            </label>

          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h2 className="font-medium">Calculated Summary</h2>
            <div className="grid grid-cols-2 gap-4 mt-3">
              <div className="p-3 bg-white rounded shadow-sm">
                <div className="text-xs text-gray-500">BMR</div>
                <div className="text-lg font-semibold">{results.bmr} kcal/day</div>
              </div>
              <div className="p-3 bg-white rounded shadow-sm">
                <div className="text-xs text-gray-500">TDEE</div>
                <div className="text-lg font-semibold">{results.tdee} kcal/day</div>
              </div>
              <div className="p-3 bg-white rounded shadow-sm">
                <div className="text-xs text-gray-500">Target Calories</div>
                <div className="text-lg font-semibold">{results.calorieGoal} kcal/day</div>
              </div>
              <div className="p-3 bg-white rounded shadow-sm">
                <div className="text-xs text-gray-500">Prakriti Guidance</div>
                <div className="text-sm">{prakritiGuidance[form.prakriti].description}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h3 className="font-medium mb-2">Macronutrient Breakdown</h3>
              <div className="flex gap-4 items-center">
                <div style={{ width: 200, height: 200 }}>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={70} label>
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="text-sm">
                  <div>Carbs: {results.macro.carbsG} g ({results.macro.carbPct}%)</div>
                  <div>Protein: {results.macro.proteinG} g ({results.macro.proteinPct}%)</div>
                  <div>Fat: {results.macro.fatG} g ({results.macro.fatPct}%)</div>
                </div>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h3 className="font-medium mb-2">Suggested Daily Meals (Ayurvedic-flavored)</h3>
              <div className="space-y-2">
                {results.meals.map((m) => (
                  <div key={m.name} className="p-2 border rounded">
                    <div className="font-semibold">{m.name}</div>
                    <ul className="list-disc ml-5 text-sm">
                      {m.items.map((it, i) => (
                        <li key={i}>{it}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-sm">
            <h3 className="font-medium mb-2">Micronutrient Snapshot</h3>
            <div style={{ width: "100%", height: 200 }}>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={results.micros}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="text-xs text-gray-600 mt-2">Note: micronutrient numbers are illustrative — for clinical use integrate with a nutrition database.</div>
          </div>

        </div>
      </div>

      <footer className="max-w-5xl mx-auto mt-4 text-sm text-gray-500">This demo is educational. For medical advice consult a qualified Ayurvedic practitioner or registered dietitian.</footer>
    </div>
  );
}