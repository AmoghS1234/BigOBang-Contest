/**
 * Debug Case Registry
 * 
 * Stores both BUGGY and CORRECT source code for Stage 3 debugging problems.
 * When a student provides a test-case input, the server runs both versions
 * through Judge0 and compares outputs. If they differ, the student found a
 * valid failing test case.
 * 
 * Also stores a `formatInput` function that converts structured field values
 * into the stdin string expected by the wrapper.
 */

const { LANG_IDS } = require('./testCaseRegistry');

const DEBUG_PROBLEMS = {
  // ═══════════════════════════════════════════════════════════════════════
  // 3-1: Cargo Optimization Failure (Fractional Knapsack)
  //   Bug: sorts by total value instead of value/weight ratio
  // ═══════════════════════════════════════════════════════════════════════
  '3-1': {
    langIds: LANG_IDS,

    // Format structured fields into stdin string
    formatInput(fields) {
      // fields = { capacity: "50", weights: [10,20,30], values: [60,100,120] }
      const n = fields.weights.length;
      const cap = fields.capacity;
      const wLine = fields.weights.join(' ');
      const vLine = fields.values.join(' ');
      return `${n} ${cap}\n${wLine}\n${vLine}`;
    },

    wrappers: {
      python: `\nimport sys\nif __name__ == "__main__":\n    data = sys.stdin.read().split()\n    n, cap = int(data[0]), float(data[1])\n    w = [float(x) for x in data[2:2+n]]\n    v = [float(x) for x in data[2+n:2+n+n]]\n    res = maximize_cargo(w, v, n, cap)\n    if isinstance(res, float) and res.is_integer():\n        print(int(res))\n    else:\n        print(f"{res:.2f}")`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <cstdio>\nusing namespace std;\n\n%%USER_CODE%%\n\nint main() {\n    int n; double cap;\n    cin >> n >> cap;\n    vector<double> w(n), v(n);\n    for (int i = 0; i < n; i++) cin >> w[i];\n    for (int i = 0; i < n; i++) cin >> v[i];\n    double res = maximize_cargo(w, v, n, cap);\n    if (res == (int)res) cout << (int)res << endl;\n    else printf("%.2f\\n", res);\n    return 0;\n}`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n\n%%USER_CODE%%\n\nint main() {\n    int n; double cap;\n    if(scanf("%d %lf", &n, &cap) != 2) return 0;\n    double* w = (double*)malloc(n * sizeof(double));\n    double* v = (double*)malloc(n * sizeof(double));\n    for (int i = 0; i < n; i++) scanf("%lf", &w[i]);\n    for (int i = 0; i < n; i++) scanf("%lf", &v[i]);\n    double res = maximize_cargo(w, v, n, cap);\n    if (res == (int)res) printf("%d\\n", (int)res);\n    else printf("%.2f\\n", res);\n    free(w); free(v);\n    return 0;\n}`,
      java: `import java.util.*;\n\npublic class Main {\n    %%USER_CODE%%\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(); double cap = sc.nextDouble();\n        double[] w = new double[n], v = new double[n];\n        for (int i = 0; i < n; i++) w[i] = sc.nextDouble();\n        for (int i = 0; i < n; i++) v[i] = sc.nextDouble();\n        double res = maximizeCargo(w, v, n, cap);\n        if (res == (int)res) System.out.println((int)res);\n        else System.out.printf("%.2f%n", res);\n    }\n}`,
    },

    buggyCode: {
      python: `def maximize_cargo(weights, values, n, capacity):\n    items = list(zip(values, weights))\n    items.sort(key=lambda x: x[0], reverse=True)\n    total_value = 0\n    for value, weight in items:\n        if capacity >= weight:\n            total_value += value\n            capacity -= weight\n        else:\n            fraction = capacity / weight\n            total_value += value * fraction\n            break\n    return total_value`,
      cpp: `#include <vector>\n#include <algorithm>\nusing namespace std;\n\nstruct Item { double value, weight; };\nbool compare(Item a, Item b) { return a.value > b.value; }\n\ndouble maximize_cargo(vector<double>& weights, vector<double>& values, int n, double capacity) {\n    vector<Item> items(n);\n    for (int i = 0; i < n; i++) { items[i].value = values[i]; items[i].weight = weights[i]; }\n    sort(items.begin(), items.end(), compare);\n    double total = 0.0;\n    for (int i = 0; i < n; i++) {\n        if (capacity >= items[i].weight) { total += items[i].value; capacity -= items[i].weight; }\n        else { total += items[i].value * (capacity / items[i].weight); break; }\n    }\n    return total;\n}`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n\ntypedef struct { double value, weight; } Item;\n\nint compare(const void* a, const void* b) {\n    double diff = ((Item*)b)->value - ((Item*)a)->value;\n    return (diff > 0) ? 1 : ((diff < 0) ? -1 : 0);\n}\n\ndouble maximize_cargo(double* weights, double* values, int n, double capacity) {\n    Item* items = (Item*)malloc(n * sizeof(Item));\n    for (int i = 0; i < n; i++) { items[i].value = values[i]; items[i].weight = weights[i]; }\n    qsort(items, n, sizeof(Item), compare);\n    double total = 0.0;\n    for (int i = 0; i < n; i++) {\n        if (capacity >= items[i].weight) { total += items[i].value; capacity -= items[i].weight; }\n        else { total += items[i].value * (capacity / items[i].weight); break; }\n    }\n    free(items);\n    return total;\n}`,
      java: `import java.util.*;\n\npublic class Main {\n    static class Item { double value, weight; Item(double v, double w) { value=v; weight=w; } }\n\n    public static double maximizeCargo(double[] weights, double[] values, int n, double capacity) {\n        Item[] items = new Item[n];\n        for (int i = 0; i < n; i++) items[i] = new Item(values[i], weights[i]);\n        Arrays.sort(items, (a, b) -> Double.compare(b.value, a.value));\n        double total = 0.0;\n        for (Item item : items) {\n            if (capacity >= item.weight) { total += item.value; capacity -= item.weight; }\n            else { total += item.value * (capacity / item.weight); break; }\n        }\n        return total;\n    }\n}`,
    },

    correctCode: {
      python: `def maximize_cargo(weights, values, n, capacity):\n    items = list(zip(values, weights))\n    items.sort(key=lambda x: x[0]/x[1], reverse=True)\n    total_value = 0\n    for value, weight in items:\n        if capacity >= weight:\n            total_value += value\n            capacity -= weight\n        else:\n            fraction = capacity / weight\n            total_value += value * fraction\n            break\n    return total_value`,
      cpp: `#include <vector>\n#include <algorithm>\nusing namespace std;\n\nstruct Item { double value, weight; };\nbool compare(Item a, Item b) { return (a.value/a.weight) > (b.value/b.weight); }\n\ndouble maximize_cargo(vector<double>& weights, vector<double>& values, int n, double capacity) {\n    vector<Item> items(n);\n    for (int i = 0; i < n; i++) { items[i].value = values[i]; items[i].weight = weights[i]; }\n    sort(items.begin(), items.end(), compare);\n    double total = 0.0;\n    for (int i = 0; i < n; i++) {\n        if (capacity >= items[i].weight) { total += items[i].value; capacity -= items[i].weight; }\n        else { total += items[i].value * (capacity / items[i].weight); break; }\n    }\n    return total;\n}`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n\ntypedef struct { double value, weight; } Item;\n\nint compare(const void* a, const void* b) {\n    double ra = ((Item*)a)->value / ((Item*)a)->weight;\n    double rb = ((Item*)b)->value / ((Item*)b)->weight;\n    return (rb > ra) ? 1 : ((rb < ra) ? -1 : 0);\n}\n\ndouble maximize_cargo(double* weights, double* values, int n, double capacity) {\n    Item* items = (Item*)malloc(n * sizeof(Item));\n    for (int i = 0; i < n; i++) { items[i].value = values[i]; items[i].weight = weights[i]; }\n    qsort(items, n, sizeof(Item), compare);\n    double total = 0.0;\n    for (int i = 0; i < n; i++) {\n        if (capacity >= items[i].weight) { total += items[i].value; capacity -= items[i].weight; }\n        else { total += items[i].value * (capacity / items[i].weight); break; }\n    }\n    free(items);\n    return total;\n}`,
      java: `import java.util.*;\n\npublic class Main {\n    static class Item { double value, weight; Item(double v, double w) { value=v; weight=w; } }\n\n    public static double maximizeCargo(double[] weights, double[] values, int n, double capacity) {\n        Item[] items = new Item[n];\n        for (int i = 0; i < n; i++) items[i] = new Item(values[i], weights[i]);\n        Arrays.sort(items, (a, b) -> Double.compare(b.value/b.weight, a.value/a.weight));\n        double total = 0.0;\n        for (Item item : items) {\n            if (capacity >= item.weight) { total += item.value; capacity -= item.weight; }\n            else { total += item.value * (capacity / item.weight); break; }\n        }\n        return total;\n    }\n}`,
    },
  },

  // ═══════════════════════════════════════════════════════════════════════
  // 3-2: Navigation System Failure (Dijkstra)
  //   Bug: marks nodes visited on push instead of pop
  // ═══════════════════════════════════════════════════════════════════════
  '3-2': {
    langIds: LANG_IDS,

    formatInput(fields) {
      // fields = { n_nodes: "4", source: "1", edge_from: [1,1,3,2], edge_to: [2,3,2,4], edge_weight: [10,1,1,1] }
      const n = parseInt(fields.n_nodes);
      const src = parseInt(fields.source);
      const m = fields.edge_from.length;
      let lines = [`${n} ${m} ${src}`];
      for (let i = 0; i < m; i++) {
        lines.push(`${fields.edge_from[i]} ${fields.edge_to[i]} ${fields.edge_weight[i]}`);
      }
      return lines.join('\n');
    },

    wrappers: {
      python: `\nimport sys\nfrom collections import defaultdict\nif __name__ == "__main__":\n    data = sys.stdin.read().split()\n    n, m, src = int(data[0]), int(data[1]), int(data[2])\n    graph = defaultdict(list)\n    for i in range(1, n+1): graph[i] = []\n    idx = 3\n    for _ in range(m):\n        u, v, w = int(data[idx]), int(data[idx+1]), int(data[idx+2])\n        graph[u].append((v, w))\n        idx += 3\n    res = shortest_path(graph, src)\n    out = []\n    for i in range(1, n+1):\n        val = res.get(i, float('inf'))\n        out.append("-1" if val == float('inf') else str(val))\n    print(" ".join(out))`,
      cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <map>\nusing namespace std;\ntypedef pair<int,int> pii;\n\n%%USER_CODE%%\n\nint main() {\n    int n, m, src; cin >> n >> m >> src;\n    map<int, vector<pii>> graph;\n    for (int i = 1; i <= n; i++) graph[i] = vector<pii>();\n    for (int i = 0; i < m; i++) {\n        int u, v, w; cin >> u >> v >> w;\n        graph[u].push_back({v, w});\n    }\n    auto res = shortest_path(graph, src);\n    for (int i = 1; i <= n; i++) {\n        int val = res.count(i) ? res[i] : (int)1e9;\n        cout << (val >= (int)1e9 ? -1 : val) << (i == n ? "" : " ");\n    }\n    cout << endl;\n    return 0;\n}`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n\n%%USER_CODE%%\n\nint main() {\n    int n, m, src;\n    if (scanf("%d %d %d", &n, &m, &src) != 3) return 0;\n    int (*edges)[3] = malloc(m * sizeof(*edges));\n    for(int i=0; i<m; i++) {\n        scanf("%d %d %d", &edges[i][0], &edges[i][1], &edges[i][2]);\n    }\n    int* dist = (int*)malloc((n+1) * sizeof(int));\n    shortest_path(n, m, edges, src, dist);\n    for(int i=1; i<=n; i++) {\n        int val = dist[i];\n        if (val == 1000000000) val = -1;\n        printf("%d%s", val, (i==n) ? "" : " ");\n    }\n    printf("\\n");\n    free(dist);\n    free(edges);\n    return 0;\n}`,
      java: `import java.util.*;\n\npublic class Main {\n    static class Edge { int node, weight; Edge(int n, int w) { node=n; weight=w; } }\n\n    %%USER_CODE%%\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt(), src = sc.nextInt();\n        Map<Integer, List<Edge>> graph = new HashMap<>();\n        for (int i = 1; i <= n; i++) graph.put(i, new ArrayList<>());\n        for (int i = 0; i < m; i++) {\n            int u = sc.nextInt(), v = sc.nextInt(), w = sc.nextInt();\n            graph.get(u).add(new Edge(v, w));\n        }\n        Map<Integer,Integer> res = shortestPath(graph, src);\n        for (int i = 1; i <= n; i++) {\n            int val = res.containsKey(i) ? res.get(i) : Integer.MAX_VALUE;\n            System.out.print((val == Integer.MAX_VALUE ? -1 : val) + (i == n ? "" : " "));\n        }\n        System.out.println();\n    }\n}`,
    },

    buggyCode: {
      python: `def shortest_path(graph, source):\n    import heapq\n    dist = {node: float('inf') for node in graph}\n    dist[source] = 0\n    visited = set()\n    pq = [(0, source)]\n    visited.add(source)\n    while pq:\n        d, node = heapq.heappop(pq)\n        for neighbor, weight in graph[node]:\n            if dist[neighbor] > d + weight:\n                dist[neighbor] = d + weight\n                if neighbor not in visited:\n                    visited.add(neighbor)\n                    heapq.heappush(pq, (dist[neighbor], neighbor))\n    return dist`,
      cpp: `#include <vector>\n#include <queue>\n#include <map>\nusing namespace std;\n\ntypedef pair<int,int> pii;\n\nmap<int,int> shortest_path(map<int, vector<pii>>& graph, int source) {\n    map<int,int> dist;\n    map<int,bool> visited;\n    for (auto& p : graph) { dist[p.first] = 1e9; visited[p.first] = false; }\n    dist[source] = 0;\n    priority_queue<pii, vector<pii>, greater<pii>> pq;\n    pq.push({0, source});\n    visited[source] = true;\n    while (!pq.empty()) {\n        int d = pq.top().first, node = pq.top().second; pq.pop();\n        for (auto& nb : graph[node]) {\n            int v = nb.first, w = nb.second;\n            if (dist[v] > d + w) { \n                dist[v] = d + w; \n                if (!visited[v]) {\n                    visited[v] = true;\n                    pq.push({dist[v], v}); \n                }\n            }\n        }\n    }\n    return dist;\n}`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n\nvoid shortest_path(int n, int m, int edges[][3], int source, int* dist) {\n    int* visited = (int*)calloc(n + 1, sizeof(int));\n    for(int i=1; i<=n; i++) dist[i] = 1000000000;\n    dist[source] = 0;\n    int* q = (int*)malloc((m + 1) * sizeof(int));\n    int head=0, tail=0;\n    q[tail++] = source;\n    visited[source] = 1;\n    while(head < tail) {\n        int u = q[head++];\n        for(int i=0; i<m; i++) {\n            if(edges[i][0] == u) {\n                int v = edges[i][1], w = edges[i][2];\n                if(dist[u] + w < dist[v]) {\n                    dist[v] = dist[u] + w;\n                    if (!visited[v]) {\n                        visited[v] = 1;\n                        q[tail++] = v;\n                    }\n                }\n            }\n        }\n    }\n    free(q);\n    free(visited);\n}`,
      java: `import java.util.*;\n\npublic class Main {\n    static class Edge { int node, weight; Edge(int n, int w) { node=n; weight=w; } }\n\n    public static Map<Integer,Integer> shortestPath(Map<Integer, List<Edge>> graph, int source) {\n        Map<Integer,Integer> dist = new HashMap<>();\n        Set<Integer> visited = new HashSet<>();\n        for (int u : graph.keySet()) dist.put(u, Integer.MAX_VALUE);\n        dist.put(source, 0);\n        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));\n        pq.offer(new int[]{0, source});\n        visited.add(source);\n        while (!pq.isEmpty()) {\n            int[] curr = pq.poll();\n            int d = curr[0], node = curr[1];\n            for (Edge nb : graph.get(node)) {\n                if (dist.get(nb.node) > d + nb.weight) {\n                    dist.put(nb.node, d + nb.weight);\n                    if (!visited.contains(nb.node)) {\n                        visited.add(nb.node);\n                        pq.offer(new int[]{dist.get(nb.node), nb.node});\n                    }\n                }\n            }\n        }\n        return dist;\n    }\n}`,
    },

    correctCode: {
      python: `def shortest_path(graph, source):\n    import heapq\n    dist = {node: float('inf') for node in graph}\n    dist[source] = 0\n    pq = [(0, source)]\n    while pq:\n        d, node = heapq.heappop(pq)\n        if d > dist[node]:\n            continue\n        for neighbor, weight in graph[node]:\n            if dist[neighbor] > d + weight:\n                dist[neighbor] = d + weight\n                heapq.heappush(pq, (dist[neighbor], neighbor))\n    return dist`,
      cpp: `#include <vector>\n#include <queue>\n#include <map>\nusing namespace std;\n\ntypedef pair<int,int> pii;\n\nmap<int,int> shortest_path(map<int, vector<pii>>& graph, int source) {\n    map<int,int> dist;\n    for (auto& p : graph) dist[p.first] = 1e9;\n    dist[source] = 0;\n    priority_queue<pii, vector<pii>, greater<pii>> pq;\n    pq.push({0, source});\n    while (!pq.empty()) {\n        int d = pq.top().first, node = pq.top().second; pq.pop();\n        if (d > dist[node]) continue;\n        for (auto& nb : graph[node]) {\n            int v = nb.first, w = nb.second;\n            if (dist[v] > d + w) {\n                dist[v] = d + w;\n                pq.push({dist[v], v});\n            }\n        }\n    }\n    return dist;\n}`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n\nvoid shortest_path(int n, int m, int edges[][3], int source, int* dist) {\n    for(int i=1; i<=n; i++) dist[i] = 1000000000;\n    dist[source] = 0;\n    for(int iter = 0; iter < n - 1; iter++) {\n        for(int i = 0; i < m; i++) {\n            int u = edges[i][0], v = edges[i][1], w = edges[i][2];\n            if(dist[u] != 1000000000 && dist[u] + w < dist[v]) {\n                dist[v] = dist[u] + w;\n            }\n        }\n    }\n}`,
      java: `import java.util.*;\n\npublic class Main {\n    static class Edge { int node, weight; Edge(int n, int w) { node=n; weight=w; } }\n\n    public static Map<Integer,Integer> shortestPath(Map<Integer, List<Edge>> graph, int source) {\n        Map<Integer,Integer> dist = new HashMap<>();\n        for (int u : graph.keySet()) dist.put(u, Integer.MAX_VALUE);\n        dist.put(source, 0);\n        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));\n        pq.offer(new int[]{0, source});\n        while (!pq.isEmpty()) {\n            int[] curr = pq.poll();\n            int d = curr[0], node = curr[1];\n            if (d > dist.get(node)) continue;\n            for (Edge nb : graph.get(node)) {\n                if (dist.get(nb.node) > d + nb.weight) {\n                    dist.put(nb.node, d + nb.weight);\n                    pq.offer(new int[]{dist.get(nb.node), nb.node});\n                }\n            }\n        }\n        return dist;\n    }\n}`,
    },
  },
};

module.exports = { DEBUG_PROBLEMS };
