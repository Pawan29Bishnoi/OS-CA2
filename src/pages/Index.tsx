import { Link } from "react-router-dom";
import { Cpu, Network, Lock, Activity } from "lucide-react";
import { Card } from "@/components/ui/card";

const Index = () => {
  const modules = [
    {
      title: "Threading Visualizer",
      description: "Explore Many-to-One, One-to-Many, and Many-to-Many threading models with interactive visualizations",
      icon: Network,
      path: "/threading",
      color: "tech-cyan",
    },
    {
      title: "Synchronization Lab",
      description: "Learn semaphores and monitors through Producer-Consumer, Reader-Writer, and Dining Philosophers problems",
      icon: Lock,
      path: "/synchronization",
      color: "tech-green",
    },
    {
      title: "CPU Scheduler",
      description: "Simulate FCFS, SJF, SRTF, RR, Priority scheduling with animated Gantt charts and performance metrics",
      icon: Cpu,
      path: "/scheduler",
      color: "tech-orange",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground font-mono">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-12">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <Activity className="w-16 h-16 text-primary animate-pulse-glow" />
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary via-tech-green to-tech-purple bg-clip-text text-transparent">
            OS Multithreading Simulator
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Interactive visualization of threading models, synchronization mechanisms, and CPU scheduling algorithms
          </p>
        </div>

        {/* Module Cards */}
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {modules.map((module) => {
            const Icon = module.icon;
            return (
              <Link key={module.path} to={module.path}>
                <Card className="p-6 bg-card border-border hover:border-primary transition-all duration-300 group hover:scale-105 hover:shadow-xl">
                  <div className="mb-4">
                    <div className={`w-14 h-14 rounded-lg bg-${module.color}/10 flex items-center justify-center group-hover:animate-pulse-glow`}>
                      <Icon className={`w-8 h-8 text-${module.color}`} />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-foreground">
                    {module.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {module.description}
                  </p>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* Features Grid */}
        <div className="mt-20 grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-bold mb-3 text-primary">Real-Time Visualization</h3>
            <p className="text-sm text-muted-foreground">
              Watch threads transition between states with smooth animations and color-coded indicators
            </p>
          </div>
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-bold mb-3 text-tech-green">Performance Metrics</h3>
            <p className="text-sm text-muted-foreground">
              Analyze waiting time, turnaround time, CPU utilization, and throughput with detailed statistics
            </p>
          </div>
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-bold mb-3 text-tech-orange">Animated Gantt Charts</h3>
            <p className="text-sm text-muted-foreground">
              View process execution timelines with color-coded animations and algorithm comparisons
            </p>
          </div>
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-bold mb-3 text-tech-purple">Interactive Learning</h3>
            <p className="text-sm text-muted-foreground">
              Experiment with different parameters, add random processes, and explore various scenarios
            </p>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-16 max-w-2xl mx-auto">
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="text-lg font-bold mb-4 text-center text-foreground">Thread State Colors</h3>
            <div className="flex flex-wrap justify-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-thread-running"></div>
                <span className="text-sm">Running</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-thread-ready"></div>
                <span className="text-sm">Ready</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-thread-blocked"></div>
                <span className="text-sm">Blocked</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-thread-terminated"></div>
                <span className="text-sm">Terminated</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
