import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function CustomerSegmentationUI() {
  /* ---------------- SAMPLE DATASET ---------------- */
  const customers = [
    { id: 1, age: 28, income: 90000, spending: 850, frequency: 9, segment: "Premium" },
    { id: 2, age: 32, income: 88000, spending: 790, frequency: 8, segment: "Premium" },
    { id: 3, age: 22, income: 35000, spending: 210, frequency: 4, segment: "Bargain" },
    { id: 4, age: 24, income: 30000, spending: 180, frequency: 3, segment: "Bargain" },
    { id: 5, age: 41, income: 60000, spending: 320, frequency: 2, segment: "Convenience" },
    { id: 6, age: 46, income: 65000, spending: 340, frequency: 2, segment: "Convenience" },
    { id: 7, age: 21, income: 25000, spending: 120, frequency: 1, segment: "New" },
    { id: 8, age: 27, income: 27000, spending: 150, frequency: 1, segment: "New" },
  ];

  /* ---------------- STATES ---------------- */
  const [selectedSegment, setSelectedSegment] = useState("All");
  const [aiRunning, setAiRunning] = useState(false);
  const [showCSV, setShowCSV] = useState(false);
  const [insightText, setInsightText] = useState("");
  const [personaText, setPersonaText] = useState("");
  const [compareA, setCompareA] = useState("Premium");
  const [compareB, setCompareB] = useState("Bargain");

  const runAI = () => {
    setAiRunning(true);
    setTimeout(() => setAiRunning(false), 1500);
  };

  /* ---------------- FILTER ---------------- */
  const filteredCustomers = useMemo(() => {
    if (selectedSegment === "All") return customers;
    return customers.filter((c) => c.segment === selectedSegment);
  }, [selectedSegment]);

  /* ---------------- KPI ---------------- */
  const totalCustomers = filteredCustomers.length;
  const avgSpend = Math.round(
    filteredCustomers.reduce((a, b) => a + b.spending, 0) /
      (filteredCustomers.length || 1)
  );
  const avgFrequency = (
    filteredCustomers.reduce((a, b) => a + b.frequency, 0) /
    (filteredCustomers.length || 1)
  ).toFixed(1);

  /* ---------------- CSV EXPORT ---------------- */
  const convertToCSV = (data) => {
    const headers = Object.keys(data[0]).join(",");
    const rows = data.map((row) => Object.values(row).join(",")).join("\n");
    return `${headers}\n${rows}`;
  };

  const downloadCSV = () => {
    const csv = convertToCSV(filteredCustomers);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "customer_dataset.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  /* ---------------- ANALYSIS ---------------- */
  const segmentCounts = Object.values(
    filteredCustomers.reduce((acc, c) => {
      acc[c.segment] = acc[c.segment] || { name: c.segment, value: 0 };
      acc[c.segment].value += 1;
      return acc;
    }, {})
  );

  const avgSpending = Object.values(
    filteredCustomers.reduce((acc, c) => {
      if (!acc[c.segment]) acc[c.segment] = { segment: c.segment, total: 0, count: 0 };
      acc[c.segment].total += c.spending;
      acc[c.segment].count += 1;
      return acc;
    }, {})
  ).map((s) => ({ segment: s.segment, avg: Math.round(s.total / s.count) }));

  /* ---------------- SMART INSIGHT GENERATOR ---------------- */
  const generateInsights = () => {
    const highestSpend = [...avgSpending].sort((a, b) => b.avg - a.avg)[0];
    const largestGroup = [...segmentCounts].sort((a, b) => b.value - a.value)[0];

    const text = `AI Insight:\n\n• ${largestGroup?.name} customers form the largest audience group.\n• ${highestSpend?.segment} customers deliver the highest revenue potential.\n• Increasing engagement campaigns for low-frequency users can improve retention.\n• Targeted premium offers should focus on high-income clusters.`;

    setInsightText(text);
  };

  /* ---------------- PERSONA AUTO GENERATOR ---------------- */
  const generatePersona = () => {
    const data = selectedSegment === "All" ? customers : filteredCustomers;

    const avgAge = Math.round(data.reduce((a, b) => a + b.age, 0) / (data.length || 1));
    const avgIncome = Math.round(data.reduce((a, b) => a + b.income, 0) / (data.length || 1));
    const avgSpendLocal = Math.round(data.reduce((a, b) => a + b.spending, 0) / (data.length || 1));
    const avgFreqLocal = (
      data.reduce((a, b) => a + b.frequency, 0) / (data.length || 1)
    ).toFixed(1);

    const persona = `AI Buyer Persona:\n\n👤 Profile: ${selectedSegment} Shopper\n• Average Age: ${avgAge}\n• Average Income: ₹${avgIncome}\n• Avg Spending: ₹${avgSpendLocal}\n• Purchase Frequency: ${avgFreqLocal}/month\n\n🎯 Behavior:\n• Values convenience and relevant offers\n• Responds well to personalized recommendations\n• Likely influenced by discounts and loyalty rewards\n\n📢 Marketing Strategy:\n• Send personalized email campaigns\n• Offer bundle deals and limited-time discounts\n• Use app notifications for engagement reminders`;

    setPersonaText(persona);
  };

  /* ---------------- SEGMENT COMPARISON ---------------- */
  const computeSegmentStats = (segment) => {
    const data = customers.filter((c) => c.segment === segment);
    return {
      segment,
      avgSpend: Math.round(data.reduce((a, b) => a + b.spending, 0) / (data.length || 1)),
      avgIncome: Math.round(data.reduce((a, b) => a + b.income, 0) / (data.length || 1)),
      avgFreq: (
        data.reduce((a, b) => a + b.frequency, 0) / (data.length || 1)
      ).toFixed(1),
    };
  };

  const comparisonData = [computeSegmentStats(compareA), computeSegmentStats(compareB)];

  const segments = ["All", "Premium", "Bargain", "Convenience", "New"];
  const compareSegments = ["Premium", "Bargain", "Convenience", "New"];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 p-6">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* HEADER */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
          <h1 className="text-4xl font-bold text-indigo-700">AI Customer Segmentation Dashboard</h1>
          <p className="text-gray-700">Interactive analytics powered by AI clustering concepts</p>
        </motion.div>

        {/* CONTROLS */}
        <Card className="rounded-2xl shadow-lg bg-white/80 backdrop-blur">
          <CardContent className="p-6 flex flex-wrap gap-4 items-center justify-between">
            <div className="flex gap-2 flex-wrap">
              {segments.map((seg) => (
                <Button
                  key={seg}
                  variant={selectedSegment === seg ? "default" : "outline"}
                  onClick={() => setSelectedSegment(seg)}
                >
                  {seg}
                </Button>
              ))}
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button onClick={runAI}>{aiRunning ? "Running AI..." : "Run AI Segmentation"}</Button>
              <Button onClick={generateInsights}>Generate Smart Insights</Button>
              <Button onClick={generatePersona}>Generate Persona</Button>
              <Button variant="secondary" onClick={() => setShowCSV(!showCSV)}>
                {showCSV ? "Hide CSV" : "View CSV"}
              </Button>
              <Button variant="outline" onClick={downloadCSV}>Download CSV</Button>
            </div>
          </CardContent>
        </Card>

        {/* SMART INSIGHT OUTPUT */}
        {insightText && (
          <Card className="bg-green-50 border border-green-200">
            <CardContent className="p-6 whitespace-pre-line text-gray-700">
              {insightText}
            </CardContent>
          </Card>
        )}

        {/* PERSONA OUTPUT */}
        {personaText && (
          <Card className="bg-yellow-50 border border-yellow-200">
            <CardContent className="p-6 whitespace-pre-line text-gray-800">
              {personaText}
            </CardContent>
          </Card>
        )}

        {/* KPI */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="bg-indigo-500 text-white"><CardContent className="p-6"><p>Total Customers</p><h2 className="text-2xl font-bold">{totalCustomers}</h2></CardContent></Card>
          <Card className="bg-purple-500 text-white"><CardContent className="p-6"><p>Average Spending</p><h2 className="text-2xl font-bold">₹{avgSpend}</h2></CardContent></Card>
          <Card className="bg-pink-500 text-white"><CardContent className="p-6"><p>Avg Purchase Frequency</p><h2 className="text-2xl font-bold">{avgFrequency}</h2></CardContent></Card>
        </div>

        {/* SEGMENT COMPARISON MODE */}
        <Card className="rounded-2xl shadow-lg bg-blue-50 border border-blue-200">
          <CardContent className="p-6 space-y-4">
            <h3 className="font-semibold text-lg">Segment Comparison Mode</h3>
            <div className="flex gap-4 flex-wrap">
              <select value={compareA} onChange={(e) => setCompareA(e.target.value)} className="p-2 border rounded">
                {compareSegments.map((s) => <option key={s}>{s}</option>)}
              </select>
              <select value={compareB} onChange={(e) => setCompareB(e.target.value)} className="p-2 border rounded">
                {compareSegments.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>

            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={comparisonData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="segment" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="avgSpend" name="Avg Spending" />
                <Bar dataKey="avgIncome" name="Avg Income" />
              </BarChart>
            </ResponsiveContainer>

            <p className="text-sm text-gray-600">
              Compare behavioral differences between two customer segments to identify which group drives revenue and which needs engagement improvement.
            </p>
          </CardContent>
        </Card>

        {/* CHARTS */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="rounded-2xl shadow-lg bg-white/80 backdrop-blur">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">Segment Distribution</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={segmentCounts} dataKey="value" nameKey="name" outerRadius={90} label>
                    {segmentCounts.map((_, i) => <Cell key={i} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-lg bg-white/80 backdrop-blur">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4">Average Spending</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={avgSpending}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="segment" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="avg" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* SCATTER */}
        <Card className="rounded-2xl shadow-lg bg-white/80 backdrop-blur">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4">Income vs Spending Pattern</h3>
            <ResponsiveContainer width="100%" height={300}>
              <ScatterChart>
                <CartesianGrid />
                <XAxis type="number" dataKey="income" name="Income" />
                <YAxis type="number" dataKey="spending" name="Spending" />
                <Tooltip />
                <Scatter data={filteredCustomers} />
              </ScatterChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* CSV VIEWER */}
        {showCSV && (
          <Card className="rounded-2xl shadow-lg bg-white/90">
            <CardContent className="p-6 overflow-auto">
              <h3 className="font-semibold mb-4">CSV Dataset View</h3>
              <pre className="text-xs whitespace-pre-wrap">
                {convertToCSV(filteredCustomers)}
              </pre>
            </CardContent>
          </Card>
        )}

        {/* TABLE */}
        <Card className="rounded-2xl shadow-lg bg-white/80 backdrop-blur">
          <CardContent className="p-6">
            <h3 className="font-semibold mb-4">Customer Dataset Table</h3>
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead className="text-left border-b">
                  <tr>
                    <th>ID</th><th>Age</th><th>Income</th><th>Spending</th><th>Frequency</th><th>Segment</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCustomers.map((c) => (
                    <tr key={c.id} className="border-b hover:bg-indigo-50">
                      <td>{c.id}</td>
                      <td>{c.age}</td>
                      <td>{c.income}</td>
                      <td>{c.spending}</td>
                      <td>{c.frequency}</td>
                      <td><Badge>{c.segment}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
