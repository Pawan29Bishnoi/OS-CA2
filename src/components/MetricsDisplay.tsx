import { Card } from "@/components/ui/card";

interface Process {
  id: number;
  waitingTime: number;
  turnaroundTime: number;
  burstTime: number;
}

interface MetricsDisplayProps {
  processes: Process[];
}

export const MetricsDisplay = ({ processes }: MetricsDisplayProps) => {
  const validProcesses = processes.filter((p) => p.waitingTime > 0 || p.turnaroundTime > 0);

  if (validProcesses.length === 0) return null;

  const avgWaitingTime =
    validProcesses.reduce((sum, p) => sum + p.waitingTime, 0) / validProcesses.length;
  const avgTurnaroundTime =
    validProcesses.reduce((sum, p) => sum + p.turnaroundTime, 0) / validProcesses.length;
  const totalBurstTime = validProcesses.reduce((sum, p) => sum + p.burstTime, 0);
  const maxCompletionTime = Math.max(...validProcesses.map((p) => p.turnaroundTime + p.waitingTime));
  const cpuUtilization = ((totalBurstTime / maxCompletionTime) * 100).toFixed(2);

  return (
    <Card className="p-6 bg-card border-border">
      <h3 className="text-lg font-bold mb-4">Performance Metrics</h3>
      <div className="grid md:grid-cols-4 gap-6">
        <div className="text-center p-4 bg-secondary rounded-lg">
          <div className="text-sm text-muted-foreground mb-1">Avg Waiting Time</div>
          <div className="text-3xl font-bold text-tech-cyan">{avgWaitingTime.toFixed(2)}</div>
          <div className="text-xs text-muted-foreground mt-1">time units</div>
        </div>
        <div className="text-center p-4 bg-secondary rounded-lg">
          <div className="text-sm text-muted-foreground mb-1">Avg Turnaround Time</div>
          <div className="text-3xl font-bold text-tech-green">{avgTurnaroundTime.toFixed(2)}</div>
          <div className="text-xs text-muted-foreground mt-1">time units</div>
        </div>
        <div className="text-center p-4 bg-secondary rounded-lg">
          <div className="text-sm text-muted-foreground mb-1">CPU Utilization</div>
          <div className="text-3xl font-bold text-tech-orange">{cpuUtilization}%</div>
          <div className="text-xs text-muted-foreground mt-1">efficiency</div>
        </div>
        <div className="text-center p-4 bg-secondary rounded-lg">
          <div className="text-sm text-muted-foreground mb-1">Throughput</div>
          <div className="text-3xl font-bold text-tech-purple">
            {(validProcesses.length / maxCompletionTime).toFixed(2)}
          </div>
          <div className="text-xs text-muted-foreground mt-1">processes/unit</div>
        </div>
      </div>

      {/* Analysis */}
      <div className="mt-6 p-4 bg-muted rounded-lg">
        <h4 className="text-sm font-semibold mb-2">Analysis</h4>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li>
            • <span className="font-semibold">Total Processes:</span> {validProcesses.length}
          </li>
          <li>
            • <span className="font-semibold">Total Execution Time:</span> {maxCompletionTime} time units
          </li>
          <li>
            • <span className="font-semibold">Total Burst Time:</span> {totalBurstTime} time units
          </li>
          <li>
            • <span className="font-semibold">Idle Time:</span> {maxCompletionTime - totalBurstTime} time
            units
          </li>
        </ul>
      </div>
    </Card>
  );
};
