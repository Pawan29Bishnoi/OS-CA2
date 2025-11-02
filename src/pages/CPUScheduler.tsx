import { useState } from "react";
import { ArrowLeft, Play, Plus, Shuffle, BarChart3 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { GanttChart } from "@/components/GanttChart";
import { MetricsDisplay } from "@/components/MetricsDisplay";

type Algorithm = "fcfs" | "sjf" | "srtf" | "rr" | "priority";

interface Process {
  id: number;
  arrivalTime: number;
  burstTime: number;
  priority: number;
  remainingTime: number;
  completionTime: number;
  waitingTime: number;
  turnaroundTime: number;
}

interface GanttItem {
  processId: number;
  start: number;
  end: number;
}

const CPUScheduler = () => {
  const [algorithm, setAlgorithm] = useState<Algorithm>("fcfs");
  const [processes, setProcesses] = useState<Process[]>([]);
  const [ganttChart, setGanttChart] = useState<GanttItem[]>([]);
  const [quantum, setQuantum] = useState(2);
  const [nextId, setNextId] = useState(1);

  // Form state
  const [arrivalTime, setArrivalTime] = useState("");
  const [burstTime, setBurstTime] = useState("");
  const [priority, setPriority] = useState("");

  const addProcess = () => {
    if (!arrivalTime || !burstTime) {
      toast.error("Please enter arrival and burst time");
      return;
    }

    const newProcess: Process = {
      id: nextId,
      arrivalTime: parseInt(arrivalTime),
      burstTime: parseInt(burstTime),
      priority: priority ? parseInt(priority) : 0,
      remainingTime: parseInt(burstTime),
      completionTime: 0,
      waitingTime: 0,
      turnaroundTime: 0,
    };

    setProcesses([...processes, newProcess]);
    setNextId(nextId + 1);
    setArrivalTime("");
    setBurstTime("");
    setPriority("");
    toast.success(`Process P${nextId} added`);
  };

  const generateRandomProcesses = () => {
    const count = Math.floor(Math.random() * 3) + 4; // 4-6 processes
    const newProcesses: Process[] = [];

    for (let i = 0; i < count; i++) {
      newProcesses.push({
        id: nextId + i,
        arrivalTime: Math.floor(Math.random() * 5),
        burstTime: Math.floor(Math.random() * 8) + 1,
        priority: Math.floor(Math.random() * 5) + 1,
        remainingTime: 0,
        completionTime: 0,
        waitingTime: 0,
        turnaroundTime: 0,
      });
      newProcesses[i].remainingTime = newProcesses[i].burstTime;
    }

    setProcesses(newProcesses);
    setNextId(nextId + count);
    toast.success(`Generated ${count} random processes`);
  };

  const calculateFCFS = () => {
    const sorted = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
    const gantt: GanttItem[] = [];
    let currentTime = 0;

    sorted.forEach((process) => {
      if (currentTime < process.arrivalTime) {
        currentTime = process.arrivalTime;
      }

      gantt.push({
        processId: process.id,
        start: currentTime,
        end: currentTime + process.burstTime,
      });

      process.completionTime = currentTime + process.burstTime;
      process.turnaroundTime = process.completionTime - process.arrivalTime;
      process.waitingTime = process.turnaroundTime - process.burstTime;
      currentTime = process.completionTime;
    });

    setGanttChart(gantt);
    setProcesses(sorted);
  };

  const calculateSJF = () => {
    const sorted = [...processes];
    const gantt: GanttItem[] = [];
    const completed: boolean[] = new Array(sorted.length).fill(false);
    let currentTime = 0;
    let completedCount = 0;

    while (completedCount < sorted.length) {
      let shortestIdx = -1;
      let shortestBurst = Infinity;

      for (let i = 0; i < sorted.length; i++) {
        if (!completed[i] && sorted[i].arrivalTime <= currentTime && sorted[i].burstTime < shortestBurst) {
          shortestBurst = sorted[i].burstTime;
          shortestIdx = i;
        }
      }

      if (shortestIdx === -1) {
        currentTime++;
        continue;
      }

      const process = sorted[shortestIdx];
      gantt.push({
        processId: process.id,
        start: currentTime,
        end: currentTime + process.burstTime,
      });

      currentTime += process.burstTime;
      process.completionTime = currentTime;
      process.turnaroundTime = process.completionTime - process.arrivalTime;
      process.waitingTime = process.turnaroundTime - process.burstTime;
      completed[shortestIdx] = true;
      completedCount++;
    }

    setGanttChart(gantt);
    setProcesses(sorted);
  };

  const calculateRoundRobin = () => {
    const queue = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
    const gantt: GanttItem[] = [];
    let currentTime = 0;
    const remaining = queue.map((p) => ({ ...p, remainingTime: p.burstTime }));

    while (remaining.some((p) => p.remainingTime > 0)) {
      for (let i = 0; i < remaining.length; i++) {
        if (remaining[i].remainingTime > 0 && remaining[i].arrivalTime <= currentTime) {
          const executeTime = Math.min(quantum, remaining[i].remainingTime);

          gantt.push({
            processId: remaining[i].id,
            start: currentTime,
            end: currentTime + executeTime,
          });

          currentTime += executeTime;
          remaining[i].remainingTime -= executeTime;

          if (remaining[i].remainingTime === 0) {
            remaining[i].completionTime = currentTime;
            remaining[i].turnaroundTime = remaining[i].completionTime - remaining[i].arrivalTime;
            remaining[i].waitingTime = remaining[i].turnaroundTime - remaining[i].burstTime;
          }
        }
      }

      if (remaining.every((p) => p.remainingTime === 0 || p.arrivalTime > currentTime)) {
        currentTime++;
      }
    }

    setGanttChart(gantt);
    setProcesses(remaining);
  };

  const runScheduler = () => {
    if (processes.length === 0) {
      toast.error("Add processes first");
      return;
    }

    switch (algorithm) {
      case "fcfs":
        calculateFCFS();
        break;
      case "sjf":
        calculateSJF();
        break;
      case "rr":
        calculateRoundRobin();
        break;
      default:
        toast.info("Algorithm not yet implemented");
    }

    toast.success("Scheduling completed!");
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-mono p-6">
      <div className="container mx-auto max-w-7xl">
        <Link to="/">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </Link>

        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 text-primary">CPU Scheduler Simulator</h1>
          <p className="text-muted-foreground">
            Visualize process scheduling with animated Gantt charts and performance metrics
          </p>
        </div>

        {/* Controls */}
        <Card className="p-6 mb-6 bg-card border-border">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground mb-2 block">Scheduling Algorithm</label>
                <Select value={algorithm} onValueChange={(value) => setAlgorithm(value as Algorithm)}>
                  <SelectTrigger className="bg-secondary">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fcfs">First Come First Serve (FCFS)</SelectItem>
                    <SelectItem value="sjf">Shortest Job First (SJF)</SelectItem>
                    <SelectItem value="srtf">Shortest Remaining Time First (SRTF)</SelectItem>
                    <SelectItem value="rr">Round Robin (RR)</SelectItem>
                    <SelectItem value="priority">Priority Scheduling</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {algorithm === "rr" && (
                <div>
                  <label className="text-sm text-muted-foreground mb-2 block">Time Quantum</label>
                  <Input
                    type="number"
                    value={quantum}
                    onChange={(e) => setQuantum(parseInt(e.target.value) || 2)}
                    className="bg-secondary"
                  />
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Arrival</label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={arrivalTime}
                    onChange={(e) => setArrivalTime(e.target.value)}
                    className="bg-secondary"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Burst</label>
                  <Input
                    type="number"
                    placeholder="5"
                    value={burstTime}
                    onChange={(e) => setBurstTime(e.target.value)}
                    className="bg-secondary"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Priority</label>
                  <Input
                    type="number"
                    placeholder="1"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="bg-secondary"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button onClick={addProcess} variant="default" className="flex-1">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Process
                </Button>
                <Button onClick={generateRandomProcesses} variant="outline">
                  <Shuffle className="mr-2 h-4 w-4" />
                  Random
                </Button>
              </div>

              <Button onClick={runScheduler} variant="default" className="w-full" size="lg">
                <Play className="mr-2 h-4 w-4" />
                Run Scheduler
              </Button>
            </div>
          </div>
        </Card>

        {/* Process Table */}
        {processes.length > 0 && (
          <Card className="p-6 mb-6 bg-card border-border overflow-x-auto">
            <h3 className="text-lg font-bold mb-4 flex items-center">
              <BarChart3 className="mr-2 h-5 w-5 text-primary" />
              Process Table
            </h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="p-2 text-left">Process</th>
                  <th className="p-2 text-center">Arrival</th>
                  <th className="p-2 text-center">Burst</th>
                  <th className="p-2 text-center">Priority</th>
                  <th className="p-2 text-center">Completion</th>
                  <th className="p-2 text-center">Waiting</th>
                  <th className="p-2 text-center">Turnaround</th>
                </tr>
              </thead>
              <tbody>
                {processes.map((process) => (
                  <tr key={process.id} className="border-b border-border/50">
                    <td className="p-2 font-bold text-primary">P{process.id}</td>
                    <td className="p-2 text-center">{process.arrivalTime}</td>
                    <td className="p-2 text-center">{process.burstTime}</td>
                    <td className="p-2 text-center">{process.priority}</td>
                    <td className="p-2 text-center">{process.completionTime || "—"}</td>
                    <td className="p-2 text-center">{process.waitingTime || "—"}</td>
                    <td className="p-2 text-center">{process.turnaroundTime || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {/* Gantt Chart */}
        {ganttChart.length > 0 && (
          <>
            <GanttChart ganttItems={ganttChart} processes={processes} />
            <MetricsDisplay processes={processes} />
          </>
        )}
      </div>
    </div>
  );
};

export default CPUScheduler;
