import { Card } from "@/components/ui/card";

interface GanttItem {
  processId: number;
  start: number;
  end: number;
}

interface Process {
  id: number;
  arrivalTime: number;
  burstTime: number;
}

interface GanttChartProps {
  ganttItems: GanttItem[];
  processes: Process[];
}

export const GanttChart = ({ ganttItems, processes }: GanttChartProps) => {
  const colors = [
    "bg-tech-cyan",
    "bg-tech-green",
    "bg-tech-orange",
    "bg-tech-purple",
    "bg-primary",
    "bg-thread-running",
    "bg-thread-ready",
  ];

  const maxTime = Math.max(...ganttItems.map((item) => item.end));
  const scale = 40; // pixels per time unit

  return (
    <Card className="p-6 mb-6 bg-card border-border overflow-x-auto">
      <h3 className="text-lg font-bold mb-4">Animated Gantt Chart</h3>
      <div className="relative min-h-[120px]">
        {/* Timeline */}
        <div className="flex mb-2">
          {Array.from({ length: maxTime + 1 }).map((_, time) => (
            <div key={time} className="flex flex-col items-center" style={{ width: scale }}>
              <div className="h-2 border-l border-border"></div>
              <span className="text-xs text-muted-foreground mt-1">{time}</span>
            </div>
          ))}
        </div>

        {/* Gantt bars */}
        <div className="relative h-16 border-t border-border">
          {ganttItems.map((item, index) => {
            const colorIndex = (item.processId - 1) % colors.length;
            const width = (item.end - item.start) * scale;
            const left = item.start * scale;

            return (
              <div
                key={index}
                className={`absolute h-12 top-2 ${colors[colorIndex]} rounded-lg flex items-center justify-center font-bold text-sm transition-all duration-500 animate-slide-in border-2 border-foreground/20`}
                style={{
                  width: `${width}px`,
                  left: `${left}px`,
                  animationDelay: `${index * 0.1}s`,
                }}
              >
                P{item.processId}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 pt-4 border-t border-border">
        <h4 className="text-sm font-semibold mb-2 text-muted-foreground">Process Colors</h4>
        <div className="flex flex-wrap gap-3">
          {processes.map((process) => {
            const colorIndex = (process.id - 1) % colors.length;
            return (
              <div key={process.id} className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded ${colors[colorIndex]}`}></div>
                <span className="text-sm">P{process.id}</span>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
};
