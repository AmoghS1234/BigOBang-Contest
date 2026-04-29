/**
 * Transform testCaseRegistry.js wrappers to batched versions.
 * Run once, then delete this file.
 */
const fs = require('fs');
const path = require('path');

// New batched wrappers for each problem
const BATCHED_WRAPPERS = {
  'hint-1': {
    python: `
import sys
if __name__ == "__main__":
    data = sys.stdin.read().split()
    idx = 0
    T = int(data[idx]); idx += 1
    for _t in range(T):
        n = int(data[idx]); idx += 1
        ans = generate_harmonics(n)
        print(str(ans).replace(" ", ""))
        print("---CASE_END---")`,
    cpp: `#include <iostream>
#include <vector>
using namespace std;

%%USER_CODE%%

int main() {
    int T; cin >> T;
    for(int t=0; t<T; t++){
        int n; cin >> n;
        vector<vector<int>> ans = generate_harmonics(n);
        cout << "[";
        for(int i=0; i<(int)ans.size(); i++){
            cout << "[";
            for(int j=0; j<(int)ans[i].size(); j++){
                cout << ans[i][j];
                if(j < (int)ans[i].size()-1) cout << ",";
            }
            cout << "]";
            if(i < (int)ans.size()-1) cout << ",";
        }
        cout << "]" << endl;
        cout << "---CASE_END---" << endl;
    }
    return 0;
}`,
    c: `#include <stdio.h>
#include <stdlib.h>

%%USER_CODE%%

int main() {
    int T; scanf("%d", &T);
    for(int t=0; t<T; t++){
        int n; scanf("%d", &n);
        int rs;
        int* rcs = NULL;
        int** ans = generate_harmonics(n, &rs, &rcs);
        printf("[");
        for(int i=0; i<rs; i++){
            printf("[");
            for(int j=0; j<rcs[i]; j++){
                printf("%d", ans[i][j]);
                if(j < rcs[i]-1) printf(",");
            }
            printf("]");
            if(i < rs-1) printf(",");
        }
        printf("]\\n");
        printf("---CASE_END---\\n");
    }
    return 0;
}`,
    java: `import java.util.*;

public class Main {
    %%USER_CODE%%

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int T = sc.nextInt();
        for(int t=0; t<T; t++){
            int n = sc.nextInt();
            List<List<Integer>> ans = generateHarmonics(n);
            System.out.print("[");
            for(int i=0; i<ans.size(); i++){
                System.out.print("[");
                for(int j=0; j<ans.get(i).size(); j++){
                    System.out.print(ans.get(i).get(j));
                    if(j < ans.get(i).size()-1) System.out.print(",");
                }
                System.out.print("]");
                if(i < ans.size()-1) System.out.print(",");
            }
            System.out.println("]");
            System.out.println("---CASE_END---");
        }
    }
}`,
  },

  '2-1': {
    python: `
import sys
if __name__ == "__main__":
    data = sys.stdin.read().split()
    idx = 0
    T = int(data[idx]); idx += 1
    for _t in range(T):
        n = int(data[idx]); idx += 1
        readings = [int(data[idx+i]) for i in range(n)]; idx += n
        print(max_fuel_surge(n, readings))
        print("---CASE_END---")`,
    cpp: `#include <iostream>
#include <vector>
using namespace std;

%%USER_CODE%%

int main() {
    int T; cin >> T;
    for(int t=0; t<T; t++){
        int n; cin >> n;
        vector<long long> readings(n);
        for (int i = 0; i < n; ++i) cin >> readings[i];
        cout << max_fuel_surge(n, readings) << endl;
        cout << "---CASE_END---" << endl;
    }
    return 0;
}`,
    c: `#include <stdio.h>
#include <stdlib.h>

%%USER_CODE%%

int main() {
    int T; scanf("%d", &T);
    for(int t=0; t<T; t++){
        int n; scanf("%d", &n);
        long long* readings = (long long*)malloc(n * sizeof(long long));
        for (int i = 0; i < n; ++i) scanf("%lld", &readings[i]);
        printf("%lld\\n", max_fuel_surge(n, readings));
        printf("---CASE_END---\\n");
        free(readings);
    }
    return 0;
}`,
    java: `import java.util.Scanner;

public class Main {
    %%USER_CODE%%

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int T = sc.nextInt();
        for(int t=0; t<T; t++){
            int n = sc.nextInt();
            long[] readings = new long[n];
            for (int i = 0; i < n; i++) readings[i] = sc.nextLong();
            System.out.println(maxFuelSurge(n, readings));
            System.out.println("---CASE_END---");
        }
    }
}`,
  },

  '2-2': {
    python: `
import sys
if __name__ == "__main__":
    data = sys.stdin.read().split()
    idx = 0
    T = int(data[idx]); idx += 1
    for _t in range(T):
        n = int(data[idx]); idx += 1
        k = int(data[idx]); idx += 1
        debris = [int(data[idx+i]) for i in range(n)]; idx += n
        print(max_debris_destroyed(n, k, debris))
        print("---CASE_END---")`,
    cpp: `#include <iostream>
#include <vector>
using namespace std;

%%USER_CODE%%

int main() {
    int T; cin >> T;
    for(int t=0; t<T; t++){
        int n, k; cin >> n >> k;
        vector<long long> debris(n);
        for (int i = 0; i < n; ++i) cin >> debris[i];
        cout << max_debris_destroyed(n, k, debris) << endl;
        cout << "---CASE_END---" << endl;
    }
    return 0;
}`,
    c: `#include <stdio.h>
#include <stdlib.h>

%%USER_CODE%%

int main() {
    int T; scanf("%d", &T);
    for(int t=0; t<T; t++){
        int n, k; scanf("%d %d", &n, &k);
        long long* debris = (long long*)malloc(n * sizeof(long long));
        for (int i = 0; i < n; ++i) scanf("%lld", &debris[i]);
        printf("%lld\\n", max_debris_destroyed(n, k, debris));
        printf("---CASE_END---\\n");
        free(debris);
    }
    return 0;
}`,
    java: `import java.util.Scanner;

public class Main {
    %%USER_CODE%%

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int T = sc.nextInt();
        for(int t=0; t<T; t++){
            int n = sc.nextInt(), k = sc.nextInt();
            long[] debris = new long[n];
            for (int i = 0; i < n; i++) debris[i] = sc.nextLong();
            System.out.println(maxDebrisDestroyed(n, k, debris));
            System.out.println("---CASE_END---");
        }
    }
}`,
  },

  '2-3': {
    python: `
import sys
if __name__ == "__main__":
    data = sys.stdin.read().split()
    idx = 0
    T = int(data[idx]); idx += 1
    for _t in range(T):
        n = int(data[idx]); idx += 1
        m = int(data[idx]); idx += 1
        links = []
        for _ in range(m):
            links.append((int(data[idx]), int(data[idx+1]), int(data[idx+2])))
            idx += 3
        print(min_repair_cost(n, m, links))
        print("---CASE_END---")`,
    cpp: `#include <iostream>
#include <vector>
#include <tuple>
using namespace std;

%%USER_CODE%%

int main() {
    int T; cin >> T;
    for(int t=0; t<T; t++){
        int n, m; cin >> n >> m;
        vector<tuple<int,int,long long>> links;
        for (int i = 0; i < m; ++i) {
            int u, v; long long w; cin >> u >> v >> w;
            links.push_back({u, v, w});
        }
        cout << min_repair_cost(n, m, links) << endl;
        cout << "---CASE_END---" << endl;
    }
    return 0;
}`,
    c: `#include <stdio.h>
#include <stdlib.h>

%%USER_CODE%%

int main() {
    int T; scanf("%d", &T);
    for(int t=0; t<T; t++){
        int n, m; scanf("%d %d", &n, &m);
        int (*links)[3] = malloc(m * sizeof(*links));
        for (int i = 0; i < m; i++) {
            scanf("%d %d %d", &links[i][0], &links[i][1], &links[i][2]);
        }
        printf("%lld\\n", min_repair_cost(n, m, links));
        printf("---CASE_END---\\n");
        free(links);
    }
    return 0;
}`,
    java: `import java.util.*;

public class Main {
    %%USER_CODE%%

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int T = sc.nextInt();
        for(int t=0; t<T; t++){
            int n = sc.nextInt(), m = sc.nextInt();
            int[][] links = new int[m][3];
            for (int i = 0; i < m; i++) {
                links[i][0] = sc.nextInt();
                links[i][1] = sc.nextInt();
                links[i][2] = sc.nextInt();
            }
            System.out.println(minRepairCost(n, m, links));
            System.out.println("---CASE_END---");
        }
    }
}`,
  },

  'hint-2': {
    python: `
import sys
if __name__ == "__main__":
    data = sys.stdin.read().split()
    idx = 0
    T = int(data[idx]); idx += 1
    for _t in range(T):
        n = int(data[idx]); idx += 1
        ans = is_happy(n)
        print("true" if ans else "false")
        print("---CASE_END---")`,
    cpp: `#include <iostream>
using namespace std;

%%USER_CODE%%

int main() {
    int T; cin >> T;
    for(int t=0; t<T; t++){
        int n; cin >> n;
        cout << (is_happy(n) ? "true" : "false") << endl;
        cout << "---CASE_END---" << endl;
    }
    return 0;
}`,
    c: `#include <stdio.h>
#include <stdbool.h>

%%USER_CODE%%

int main() {
    int T; scanf("%d", &T);
    for(int t=0; t<T; t++){
        int n; scanf("%d", &n);
        printf(is_happy(n) ? "true\\n" : "false\\n");
        printf("---CASE_END---\\n");
    }
    return 0;
}`,
    java: `import java.util.*;

public class Main {
    %%USER_CODE%%

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int T = sc.nextInt();
        for(int t=0; t<T; t++){
            int n = sc.nextInt();
            System.out.println(isHappy(n) ? "true" : "false");
            System.out.println("---CASE_END---");
        }
    }
}`,
  },

  '3-1': {
    python: `
import sys
if __name__ == "__main__":
    data = sys.stdin.read().split()
    idx = 0
    T = int(data[idx]); idx += 1
    for _t in range(T):
        n = int(data[idx]); idx += 1
        cap = float(data[idx]); idx += 1
        w = [float(data[idx+i]) for i in range(n)]; idx += n
        v = [float(data[idx+i]) for i in range(n)]; idx += n
        res = maximize_cargo(w, v, n, cap)
        if isinstance(res, float) and res.is_integer():
            print(int(res))
        else:
            print(f"{res:.2f}")
        print("---CASE_END---")`,
    cpp: `#include <iostream>
#include <vector>
#include <algorithm>
#include <cstdio>
using namespace std;

%%USER_CODE%%

int main() {
    int T; cin >> T;
    for(int t=0; t<T; t++){
        int n; double cap;
        cin >> n >> cap;
        vector<double> w(n), v(n);
        for (int i = 0; i < n; i++) cin >> w[i];
        for (int i = 0; i < n; i++) cin >> v[i];
        double res = maximize_cargo(w, v, n, cap);
        if (res == (int)res) cout << (int)res << endl;
        else printf("%.2f\\n", res);
        cout << "---CASE_END---" << endl;
    }
    return 0;
}`,
    c: `#include <stdio.h>
#include <stdlib.h>

%%USER_CODE%%

int main() {
    int T; scanf("%d", &T);
    for(int t=0; t<T; t++){
        int n; double cap;
        scanf("%d %lf", &n, &cap);
        double* w = (double*)malloc(n * sizeof(double));
        double* v = (double*)malloc(n * sizeof(double));
        for (int i = 0; i < n; i++) scanf("%lf", &w[i]);
        for (int i = 0; i < n; i++) scanf("%lf", &v[i]);
        double res = maximize_cargo(w, v, n, cap);
        if (res == (int)res) printf("%d\\n", (int)res);
        else printf("%.2f\\n", res);
        printf("---CASE_END---\\n");
        free(w); free(v);
    }
    return 0;
}`,
    java: `import java.util.*;

public class Main {
    %%USER_CODE%%

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int T = sc.nextInt();
        for(int t=0; t<T; t++){
            int n = sc.nextInt(); double cap = sc.nextDouble();
            double[] w = new double[n], v = new double[n];
            for (int i = 0; i < n; i++) w[i] = sc.nextDouble();
            for (int i = 0; i < n; i++) v[i] = sc.nextDouble();
            double res = maximizeCargo(w, v, n, cap);
            if (res == (int)res) System.out.println((int)res);
            else System.out.printf("%.2f%n", res);
            System.out.println("---CASE_END---");
        }
    }
}`,
  },

  '3-2': {
    python: `
import sys
from collections import defaultdict
if __name__ == "__main__":
    data = sys.stdin.read().split()
    idx = 0
    T = int(data[idx]); idx += 1
    for _t in range(T):
        n = int(data[idx]); idx += 1
        m = int(data[idx]); idx += 1
        src = int(data[idx]); idx += 1
        graph = defaultdict(list)
        for i in range(1, n+1): graph[i] = []
        for _ in range(m):
            u, v, w = int(data[idx]), int(data[idx+1]), int(data[idx+2])
            graph[u].append((v, w))
            idx += 3
        res = shortest_path(graph, src)
        out = []
        for i in range(1, n+1):
            val = res.get(i, float('inf'))
            out.append("-1" if val == float('inf') else str(val))
        print(" ".join(out))
        print("---CASE_END---")`,
    cpp: `#include <iostream>
#include <vector>
#include <queue>
#include <map>
using namespace std;
typedef pair<int,int> pii;

%%USER_CODE%%

int main() {
    int T; cin >> T;
    for(int t=0; t<T; t++){
        int n, m, src; cin >> n >> m >> src;
        map<int, vector<pii>> graph;
        for (int i = 1; i <= n; i++) graph[i] = vector<pii>();
        for (int i = 0; i < m; i++) {
            int u, v, w; cin >> u >> v >> w;
            graph[u].push_back({v, w});
        }
        auto res = shortest_path(graph, src);
        for (int i = 1; i <= n; i++) {
            int val = res.count(i) ? res[i] : (int)1e9;
            cout << (val >= (int)1e9 ? -1 : val) << (i == n ? "" : " ");
        }
        cout << endl;
        cout << "---CASE_END---" << endl;
    }
    return 0;
}`,
    c: `#include <stdio.h>
#include <stdlib.h>

%%USER_CODE%%

int main() {
    int T; scanf("%d", &T);
    for(int t=0; t<T; t++){
        int n, m, src;
        scanf("%d %d %d", &n, &m, &src);
        int (*edges)[3] = malloc(m * sizeof(*edges));
        for(int i=0; i<m; i++) {
            scanf("%d %d %d", &edges[i][0], &edges[i][1], &edges[i][2]);
        }
        int* dist = (int*)malloc((n+1) * sizeof(int));
        shortest_path(n, m, edges, src, dist);
        for(int i=1; i<=n; i++) {
            int val = dist[i];
            if (val == 1000000000) val = -1;
            printf("%d%s", val, (i==n) ? "" : " ");
        }
        printf("\\n");
        printf("---CASE_END---\\n");
        free(dist);
        free(edges);
    }
    return 0;
}`,
    java: `import java.util.*;

public class Main {
    static class Edge { int node, weight; Edge(int n, int w) { node=n; weight=w; } }

    %%USER_CODE%%

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int T = sc.nextInt();
        for(int t=0; t<T; t++){
            int n = sc.nextInt(), m = sc.nextInt(), src = sc.nextInt();
            Map<Integer, List<Edge>> graph = new HashMap<>();
            for (int i = 1; i <= n; i++) graph.put(i, new ArrayList<>());
            for (int i = 0; i < m; i++) {
                int u = sc.nextInt(), v = sc.nextInt(), w = sc.nextInt();
                graph.get(u).add(new Edge(v, w));
            }
            Map<Integer,Integer> res = shortestPath(graph, src);
            for (int i = 1; i <= n; i++) {
                int val = res.containsKey(i) ? res.get(i) : Integer.MAX_VALUE;
                System.out.print((val == Integer.MAX_VALUE ? -1 : val) + (i == n ? "" : " "));
            }
            System.out.println();
            System.out.println("---CASE_END---");
        }
    }
}`,
  },
};

// Read current file
const filePath = path.join(__dirname, 'testCaseRegistry.js');
const content = fs.readFileSync(filePath, 'utf-8');

// Use a simple approach: find and replace each problem's wrappers object
// We'll use eval-like parsing to rebuild the file

// Step 1: Load the current registry to get test case data
const { TEST_CASES } = require('./testCaseRegistry');

// Step 2: Build new file content
let output = `/**
 * Test Case Registry (Batched Execution)
 * 
 * Central store for all Judge0-evaluated problems.
 * Wrappers use a batched "Test Runner" pattern:
 *   1. Read T (number of test cases) from stdin
 *   2. Loop T times, calling the user's function per case
 *   3. Print each output followed by "---CASE_END---" delimiter
 * This allows all test cases to run in a SINGLE Judge0 submission.
 */

const LANG_IDS = { python: 71, cpp: 54, c: 50, java: 62 };

const TEST_CASES = {\n`;

const problemOrder = ['hint-1', '2-1', '2-2', '2-3', 'hint-2', '3-1', '3-2'];
const problemComments = {
  'hint-1': '// STAGE 1 HIDDEN PROBLEM: Pascal\'s Triangle',
  '2-1':    '// STAGE 2-1: Fuel Surge Stabilizer (Max Profit / Kadane variant)',
  '2-2':    '// STAGE 2-2: Debris Shield Activation (Sliding Window Max Sum)',
  '2-3':    '// STAGE 2-3: Interstellar Power Grid (MST / Kruskal\'s)',
  'hint-2': '// STAGE 2 HIDDEN: Gravimetric Cycle Analysis (Happy Number)',
  '3-1':    '// STAGE 3-1: Cargo Optimization Failure (Fractional Knapsack debug)',
  '3-2':    '// STAGE 3-2: Navigation System Failure (Dijkstra debug)',
};

for (const pid of problemOrder) {
  const prob = TEST_CASES[pid];
  const wrappers = BATCHED_WRAPPERS[pid];
  
  output += `  // ${'═'.repeat(71)}\n`;
  output += `  ${problemComments[pid]}\n`;
  output += `  // ${'═'.repeat(71)}\n`;
  output += `  '${pid}': {\n`;
  output += `    langIds: LANG_IDS,\n`;
  output += `    wrappers: {\n`;
  
  for (const lang of ['python', 'cpp', 'c', 'java']) {
    // Escape the wrapper string for inclusion in a JS template literal
    const w = wrappers[lang]
      .replace(/\\/g, '\\\\')     // escape backslashes
      .replace(/`/g, '\\`')      // escape backticks
      .replace(/\$/g, '\\$');    // escape dollar signs
    output += `      ${lang}: \`${w}\`,\n`;
  }
  
  output += `    },\n`;
  output += `    visibleCases: ${JSON.stringify(prob.visibleCases, null, 6).replace(/\n/g, '\n    ')},\n`;
  output += `    hiddenCases: ${JSON.stringify(prob.hiddenCases, null, 6).replace(/\n/g, '\n    ')},\n`;
  output += `  },\n\n`;
}

output += `};\n\nmodule.exports = { TEST_CASES, LANG_IDS };\n`;

fs.writeFileSync(filePath, output, 'utf-8');
console.log('✅ testCaseRegistry.js rewritten with batched wrappers!');
console.log(`   ${problemOrder.length} problems × 4 languages = ${problemOrder.length * 4} wrappers updated.`);
