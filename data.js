(function () {
  window.MENTOR_DATA = {
    evolutionSteps: [
      "Existing Concept",
      "Limitation",
      "Real Problem",
      "New Requirement",
      "Solution",
      "JVM Internals",
      "Practical Code",
      "New Limitation",
      "Next Concept"
    ],

    hints: {
      1: "<strong>Hint 1 (Stopwatch Timing):</strong> Save the start time with <code>long start = System.currentTimeMillis();</code> before starting your 4 calls, then subtract <code>System.currentTimeMillis() - start</code> after they finish—just like starting and stopping a stopwatch!",
      2: "<strong>Hint 2 (Same Roll Number / PID Proof):</strong> Inside your helper method, print <code>Thread.currentThread().getName()</code> and <code>ProcessHandle.current().pid()</code>. Every thread will print the exact same PID number, proving all 4 helpers live inside one running Java app.",
      3: "<strong>Hint 3 (Don't Wait Inside the First Loop!):</strong> Put your 4 <code>Thread</code> objects in an array or list. Call <code>.start()</code> on all 4 first, and <em>then</em> call <code>.join()</code> on all 4 in a second loop. If you call <code>t.start(); t.join();</code> back-to-back in one loop, helper #2 won't even start until helper #1 finishes!"
    },

    modules: [
      {
        id: 1,
        title: "Thread Fundamentals & OS/JVM Execution",
        topics: [
          { id: "1.1", title: "OS Processes vs. Threads (memory isolation vs. shared heap)", hasLesson: true },
          { id: "1.2", title: "Sequential execution bottlenecks & why multithreading exists" },
          { id: "1.3", title: "Concurrency vs. Parallelism" },
          { id: "1.4", title: "CPU cores, OS thread scheduling, time-slicing, and context switching overhead" },
          { id: "1.5", title: "User threads vs. Daemon threads (and JVM shutdown behavior)" },
          { id: "1.6", title: "Java Thread lifecycle & Thread.State transitions (NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING, TERMINATED)" }
        ]
      },
      {
        id: 2,
        title: "Creating, Controlling & Managing Threads",
        topics: [
          { id: "2.1", title: "Thread class vs. Runnable vs. Callable" },
          { id: "2.2", title: "start() vs. run() (stack frame allocation internals)" },
          { id: "2.3", title: "Thread coordination primitives: sleep(), join(), yield(), isAlive()" },
          { id: "2.4", title: "Thread naming, priorities (and why OS schedulers often ignore priorities)" },
          { id: "2.5", title: "Cooperative cancellation: interrupt(), isInterrupted(), Thread.interrupted(), and InterruptedException" },
          { id: "2.6", title: "Thread exception handling & UncaughtExceptionHandler" }
        ]
      },
      {
        id: 3,
        title: "Shared Mutable State & Thread Safety Foundations",
        topics: [
          { id: "3.1", title: "JVM Stack vs. Heap in multithreaded execution" },
          { id: "3.2", title: "Shared mutable state, critical sections, and race conditions (check-then-act & read-modify-write)" },
          { id: "3.3", title: "The Three Pillars of Thread Safety: Atomicity, Visibility, and Ordering" },
          { id: "3.4", title: "Lock-free thread safety strategies: Stateless objects, Thread Confinement, and Immutability (final)" }
        ]
      },
      {
        id: 4,
        title: "Intrinsic Synchronization, Monitors & Liveness Failures",
        topics: [
          { id: "4.1", title: "synchronized methods vs. synchronized blocks" },
          { id: "4.2", title: "Object-level locks (this / private lock objects) vs. Class-level locks (ClassName.class)" },
          { id: "4.3", title: "Intrinsic locks (Monitors), object headers (Mark Word), and reentrancy" },
          { id: "4.4", title: "Inter-thread signaling: wait(), notify(), notifyAll(), and why wait() must sit inside a while loop" },
          { id: "4.5", title: "Liveness hazards: Deadlocks (Coffman conditions), Livelocks, and Starvation" },
          { id: "4.6", title: "Lock granularity, lock splitting, and lock contention" }
        ]
      },
      {
        id: 5,
        title: "The Java Memory Model (JMM)",
        topics: [
          { id: "5.1", title: "CPU caches (L1/L2/L3), store buffers, and visibility failures" },
          { id: "5.2", title: "volatile keyword: visibility and ordering guarantees (and why volatile does NOT guarantee atomicity)" },
          { id: "5.3", title: "Instruction reordering (compiler, JIT, and CPU) & memory barriers (fences)" },
          { id: "5.4", title: "The Happens-Before relationship rules" },
          { id: "5.5", title: "Safe publication, final field semantics, and Double-Checked Locking (DCL)" }
        ]
      },
      {
        id: 6,
        title: "Lock-Free Atomics & Explicit java.util.concurrent.locks",
        topics: [
          { id: "6.1", title: "Hardware Compare-And-Swap (CAS) & the ABA problem" },
          { id: "6.2", title: "AtomicInteger, AtomicLong, AtomicReference, AtomicStampedReference, and LongAdder" },
          { id: "6.3", title: "ReentrantLock: fairness policies, tryLock(), timed lock acquisition, and lockInterruptibly()" },
          { id: "6.4", title: "Condition objects (multiple wait-sets per lock)" },
          { id: "6.5", title: "ReentrantReadWriteLock & StampedLock (optimistic reading)" },
          { id: "6.6", title: "Synchronizers: Semaphore, CountDownLatch, CyclicBarrier, Phaser, and LockSupport (park/unpark)" },
          { id: "6.7", title: "Brief introduction to VarHandle (Java 9+) as the modern replacement for sun.misc.Unsafe" }
        ]
      },
      {
        id: 7,
        title: "The Executor Framework & Thread Pool Internals",
        topics: [
          { id: "7.1", title: "Why raw new Thread() fails in production (creation overhead, unbounded memory/CPU exhaustion)" },
          { id: "7.2", title: "Executor, ExecutorService, and ScheduledExecutorService" },
          { id: "7.3", title: "ThreadPoolExecutor internals: corePoolSize, maximumPoolSize, keepAliveTime, BlockingQueue, ThreadFactory" },
          { id: "7.4", title: "Factory pools & hidden traps: newFixedThreadPool, newCachedThreadPool, newSingleThreadExecutor, newScheduledThreadPool" },
          { id: "7.5", title: "Rejection strategies: AbortPolicy, CallerRunsPolicy, DiscardPolicy, DiscardOldestPolicy" },
          { id: "7.6", title: "Future, Callable, task cancellation (cancel(true)), timeouts, and graceful shutdown" }
        ]
      },
      {
        id: 8,
        title: "Modern Asynchronous & Concurrent Utilities",
        topics: [
          { id: "8.1", title: "CompletableFuture: non-blocking pipelines (supplyAsync, thenApply, thenCompose, thenCombine, allOf, anyOf)" },
          { id: "8.2", title: "Asynchronous exception handling (exceptionally, handle, whenComplete) & custom executors" },
          { id: "8.3", title: "ForkJoinPool, divide-and-conquer tasks, work-stealing queues, and Parallel Streams pitfalls" },
          { id: "8.4", title: "Concurrent Collections: ConcurrentHashMap internals (CAS + per-bin synchronized + tree bins), CopyOnWriteArrayList" },
          { id: "8.5", title: "Producer-Consumer queues: BlockingQueue (ArrayBlockingQueue, LinkedBlockingQueue, SynchronousQueue) & backpressure" },
          { id: "8.6", title: "ThreadLocal, InheritableThreadLocal, and memory leak risks in pooled threads" }
        ]
      },
      {
        id: 9,
        title: "Java 21+ Virtual Threads & Structured Concurrency",
        topics: [
          { id: "9.1", title: "Platform threads (1:1 OS thread mapping) vs. Virtual threads (M:N mounting on carrier threads)" },
          { id: "9.2", title: "How continuations, heap-stored stacks, and ForkJoinPool carrier schedulers work internally" },
          { id: "9.3", title: "Thread-per-request scalability vs. reactive programming" },
          { id: "9.4", title: "Virtual thread pitfalls: Pinning (Java 21–23 vs. JEP 491 in Java 24+), ThreadLocal bloat, pooling anti-pattern" },
          { id: "9.5", title: "Structured Concurrency (StructuredTaskScope) and ScopedValue" },
          { id: "9.6", title: "Configuring Virtual Threads in Spring Boot 3.2+ (spring.threads.virtual.enabled=true)" }
        ]
      },
      {
        id: 10,
        title: "Real-World Enterprise & Spring Boot Concurrency",
        topics: [
          { id: "10.1", title: "Embedded Tomcat request lifecycle & connector thread pool sizing" },
          { id: "10.2", title: "Database connection pools (HikariCP) & connection pool starvation/deadlocks" },
          { id: "10.3", title: "Spring @Async internals, proxy limitations, and custom TaskExecutor tuning" },
          { id: "10.4", title: "Concurrency in microservices: idempotency keys, duplicate request handling, and business race conditions" },
          { id: "10.5", title: "Database concurrency vs. JVM concurrency: isolation levels, @Version optimistic locking, SELECT FOR UPDATE" },
          { id: "10.6", title: "Kafka consumer concurrency (partitions, consumer groups, offset commits) & distributed locking basics" }
        ]
      },
      {
        id: 11,
        title: "Production Debugging, Testing & Performance Tuning",
        topics: [
          { id: "11.1", title: "Capturing and analyzing Thread Dumps (jstack, jcmd Thread.print)" },
          { id: "11.2", title: "Identifying deadlocks, BLOCKED lock chains, and thread pool starvation in dumps" },
          { id: "11.3", title: "CPU-bound vs. I/O-bound thread pool sizing formulas (Little's Law & Brian Goetz's formula)" },
          { id: "11.4", title: "Java Flight Recorder (JFR) & JDK Mission Control for lock contention and pinning events" },
          { id: "11.5", title: "Benchmarking pitfalls & JMH (Java Microbenchmark Harness) basics" },
          { id: "11.6", title: "Testing concurrent code deterministically (CountDownLatch, CyclicBarrier, stress loops)" }
        ]
      }
    ],

    capstones: [
      {
        id: 1,
        title: "Multithreaded Log/File Processing Engine",
        modules: "Modules 1–3, 7–8",
        focus: "Partition huge log files across worker pools without OutOfMemoryError or lock contention."
      },
      {
        id: 2,
        title: "Bounded Producer-Consumer Pipeline with Backpressure",
        modules: "Modules 4, 6, 8",
        focus: "Prevent memory exhaustion under burst traffic using BlockingQueue bounds and graceful shutdown."
      },
      {
        id: 3,
        title: "Custom Thread Pool Implementation from Scratch",
        modules: "Modules 2, 4, 6, 7",
        focus: "Build worker lifecycle, task queue, rejection policy, and interrupt-driven shutdown yourself."
      },
      {
        id: 4,
        title: "High-Throughput Concurrent Cache with Expiration & Eviction",
        modules: "Modules 5, 6, 8",
        focus: "Combine ConcurrentHashMap, CAS/StampedLock, and background cleanup safely."
      },
      {
        id: 5,
        title: "Asynchronous Microservice Aggregator using CompletableFuture",
        modules: "Modules 7, 8",
        focus: "Fan-out parallel downstream calls with custom executors, per-call timeouts, and fallback handling."
      },
      {
        id: 6,
        title: "Thread-Safe Spring Boot Inventory/Booking API",
        modules: "Modules 3, 4, 10",
        focus: "Compare optimistic (@Version), pessimistic (SELECT FOR UPDATE), and JVM locks under load."
      },
      {
        id: 7,
        title: "High-Concurrency I/O Service Migrated to Java 21 Virtual Threads",
        modules: "Modules 9, 10, 11",
        focus: "Migrate blocking REST endpoints, eliminate synchronized pinning, and benchmark HikariCP limits."
      },
      {
        id: 8,
        title: "Production Incident Simulation: Thread Dump Diagnostics",
        modules: "Modules 4, 10, 11",
        focus: "Capture and diagnose real jstack/JFR deadlocks, BLOCKED chains, and pool starvation."
      }
    ]
  };
})();
