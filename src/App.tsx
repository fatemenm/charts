import "./App.css";
import data from "./data.json";
import Chart from "./Chart";

export interface Chart {
  title: string;
  data: [number, number | [number, number, number]][];
}

function App() {
  const charts = Array.isArray(data) ? (data as Chart[]) : [];

  return (
    <div className="container">
      <h1>Charts</h1>
      <div className="charts">
        {charts.length === 0 ? (
          <div>No chart data available.</div>
        ) : (
          charts.map((chart) => (
            <Chart key={chart.title} chart={chart} width={1000} height={500} />
          ))
        )}
      </div>
    </div>
  );
}

export default App;
