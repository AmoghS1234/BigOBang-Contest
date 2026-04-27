/**
 * Test Case Registry
 * 
 * Central store for all Judge0-evaluated problems.
 * Each entry contains:
 *   - visibleCases:  shown to the student (no points awarded)
 *   - hiddenCases:   not shown (each pass = points)
 *   - wrappers:      code wrappers per language to bridge user code with I/O
 *   - langIds:       Judge0 language IDs per language
 */

const LANG_IDS = { python: 71, cpp: 54, c: 50, java: 62 };

const TEST_CASES = {
  // ═══════════════════════════════════════════════════════════════════════
  // STAGE 1 HIDDEN PROBLEM: Pascal's Triangle
  // ═══════════════════════════════════════════════════════════════════════
  'hint-1': {
    langIds: LANG_IDS,
    wrappers: {
      python: `\nimport sys\nif __name__ == "__main__":\n    n = int(sys.stdin.read().strip())\n    ans = generate_harmonics(n)\n    print(str(ans).replace(" ", ""))`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\n%%USER_CODE%%\n\nint main() {\n    int n; if(!(cin >> n)) return 0;\n    vector<vector<int>> ans = generate_harmonics(n);\n    cout << "[";\n    for(int i=0; i<ans.size(); i++){\n        cout << "[";\n        for(int j=0; j<ans[i].size(); j++){\n            cout << ans[i][j];\n            if(j < ans[i].size()-1) cout << ",";\n        }\n        cout << "]";\n        if(i < ans.size()-1) cout << ",";\n    }\n    cout << "]" << endl;\n    return 0;\n}`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n\n%%USER_CODE%%\n\nint main() {\n    int n; if(scanf("%d", &n) != 1) return 0;\n    int rs;\n    int* rcs = NULL;\n    int** ans = generate_harmonics(n, &rs, &rcs);\n    printf("[");\n    for(int i=0; i<rs; i++){\n        printf("[");\n        for(int j=0; j<rcs[i]; j++){\n            printf("%d", ans[i][j]);\n            if(j < rcs[i]-1) printf(",");\n        }\n        printf("]");\n        if(i < rs-1) printf(",");\n    }\n    printf("]\\n");\n    return 0;\n}`,
      java: `import java.util.*;\n\npublic class Main {\n    %%USER_CODE%%\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if(!sc.hasNextInt()) return;\n        int n = sc.nextInt();\n        List<List<Integer>> ans = generateHarmonics(n);\n        System.out.print("[");\n        for(int i=0; i<ans.size(); i++){\n            System.out.print("[");\n            for(int j=0; j<ans.get(i).size(); j++){\n                System.out.print(ans.get(i).get(j));\n                if(j < ans.get(i).size()-1) System.out.print(",");\n            }\n            System.out.print("]");\n            if(i < ans.size()-1) System.out.print(",");\n        }\n        System.out.println("]");\n    }\n}`,
    },
    visibleCases: [
      { input: '5', expectedOutput: '[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]]' },
      { input: '1', expectedOutput: '[[1]]' },
      { input: '3', expectedOutput: '[[1],[1,1],[1,2,1]]' },
      { input: '2', expectedOutput: '[[1],[1,1]]' },
    ],
    hiddenCases: [
      { input: '4', expectedOutput: '[[1],[1,1],[1,2,1],[1,3,3,1]]' },
      { input: '6', expectedOutput: '[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1]]' },
      { input: '7', expectedOutput: '[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1]]' },
      { input: '8', expectedOutput: '[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1]]' },
      { input: '9', expectedOutput: '[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1]]' },
      { input: '10', expectedOutput: '[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1]]' },
      { input: '11', expectedOutput: '[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1]]' },
      { input: '12', expectedOutput: '[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1],[1,11,55,165,330,462,462,330,165,55,11,1]]' },
      { input: '13', expectedOutput: '[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1],[1,11,55,165,330,462,462,330,165,55,11,1],[1,12,66,220,495,792,924,792,495,220,66,12,1]]' },
      { input: '14', expectedOutput: '[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1],[1,11,55,165,330,462,462,330,165,55,11,1],[1,12,66,220,495,792,924,792,495,220,66,12,1],[1,13,78,286,715,1287,1716,1716,1287,715,286,78,13,1]]' },
      { input: '15', expectedOutput: '[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1],[1,11,55,165,330,462,462,330,165,55,11,1],[1,12,66,220,495,792,924,792,495,220,66,12,1],[1,13,78,286,715,1287,1716,1716,1287,715,286,78,13,1],[1,14,91,364,1001,2002,3003,3432,3003,2002,1001,364,91,14,1]]' },
      { input: '16', expectedOutput: '[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1],[1,11,55,165,330,462,462,330,165,55,11,1],[1,12,66,220,495,792,924,792,495,220,66,12,1],[1,13,78,286,715,1287,1716,1716,1287,715,286,78,13,1],[1,14,91,364,1001,2002,3003,3432,3003,2002,1001,364,91,14,1],[1,15,105,455,1365,3003,5005,6435,6435,5005,3003,1365,455,105,15,1]]' },
      { input: '17', expectedOutput: '[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1],[1,11,55,165,330,462,462,330,165,55,11,1],[1,12,66,220,495,792,924,792,495,220,66,12,1],[1,13,78,286,715,1287,1716,1716,1287,715,286,78,13,1],[1,14,91,364,1001,2002,3003,3432,3003,2002,1001,364,91,14,1],[1,15,105,455,1365,3003,5005,6435,6435,5005,3003,1365,455,105,15,1],[1,16,120,560,1820,4368,8008,11440,12870,11440,8008,4368,1820,560,120,16,1]]' },
      { input: '18', expectedOutput: '[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1],[1,11,55,165,330,462,462,330,165,55,11,1],[1,12,66,220,495,792,924,792,495,220,66,12,1],[1,13,78,286,715,1287,1716,1716,1287,715,286,78,13,1],[1,14,91,364,1001,2002,3003,3432,3003,2002,1001,364,91,14,1],[1,15,105,455,1365,3003,5005,6435,6435,5005,3003,1365,455,105,15,1],[1,16,120,560,1820,4368,8008,11440,12870,11440,8008,4368,1820,560,120,16,1],[1,17,136,680,2380,6188,12376,19448,24310,24310,19448,12376,6188,2380,680,136,17,1]]' },
      { input: '19', expectedOutput: '[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1],[1,11,55,165,330,462,462,330,165,55,11,1],[1,12,66,220,495,792,924,792,495,220,66,12,1],[1,13,78,286,715,1287,1716,1716,1287,715,286,78,13,1],[1,14,91,364,1001,2002,3003,3432,3003,2002,1001,364,91,14,1],[1,15,105,455,1365,3003,5005,6435,6435,5005,3003,1365,455,105,15,1],[1,16,120,560,1820,4368,8008,11440,12870,11440,8008,4368,1820,560,120,16,1],[1,17,136,680,2380,6188,12376,19448,24310,24310,19448,12376,6188,2380,680,136,17,1],[1,18,153,816,3060,8568,18564,31824,43758,48620,43758,31824,18564,8568,3060,816,153,18,1]]' },
      { input: '20', expectedOutput: '[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1],[1,11,55,165,330,462,462,330,165,55,11,1],[1,12,66,220,495,792,924,792,495,220,66,12,1],[1,13,78,286,715,1287,1716,1716,1287,715,286,78,13,1],[1,14,91,364,1001,2002,3003,3432,3003,2002,1001,364,91,14,1],[1,15,105,455,1365,3003,5005,6435,6435,5005,3003,1365,455,105,15,1],[1,16,120,560,1820,4368,8008,11440,12870,11440,8008,4368,1820,560,120,16,1],[1,17,136,680,2380,6188,12376,19448,24310,24310,19448,12376,6188,2380,680,136,17,1],[1,18,153,816,3060,8568,18564,31824,43758,48620,43758,31824,18564,8568,3060,816,153,18,1],[1,19,171,969,3876,11628,27132,50388,75582,92378,92378,75582,50388,27132,11628,3876,969,171,19,1]]' },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════
  // STAGE 2-1: Fuel Surge Stabilizer (Max Profit / Kadane variant)
  // ═══════════════════════════════════════════════════════════════════════
  '2-1': {
    langIds: LANG_IDS,
    wrappers: {
      python: `\nimport sys\nif __name__ == "__main__":\n    data = sys.stdin.read().split()\n    n = int(data[0])\n    readings = [int(x) for x in data[1:1+n]]\n    print(max_fuel_surge(n, readings))`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\n%%USER_CODE%%\n\nint main() {\n    int n; cin >> n;\n    vector<long long> readings(n);\n    for (int i = 0; i < n; ++i) cin >> readings[i];\n    cout << max_fuel_surge(n, readings) << endl;\n    return 0;\n}`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n\n%%USER_CODE%%\n\nint main() {\n    int n; if(scanf("%d", &n) != 1) return 0;\n    long long* readings = (long long*)malloc(n * sizeof(long long));\n    for (int i = 0; i < n; ++i) scanf("%lld", &readings[i]);\n    printf("%lld\\n", max_fuel_surge(n, readings));\n    free(readings);\n    return 0;\n}`,
      java: `import java.util.Scanner;\n\npublic class Main {\n    %%USER_CODE%%\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long[] readings = new long[n];\n        for (int i = 0; i < n; i++) readings[i] = sc.nextLong();\n        System.out.println(maxFuelSurge(n, readings));\n    }\n}`,
    },
    visibleCases: [
      { input: '6\n7 1 5 3 6 4', expectedOutput: '5' },
      { input: '5\n7 6 4 3 1', expectedOutput: '0' },
      { input: '4\n1 2 3 4', expectedOutput: '3' },
      { input: '4\n5 5 5 5', expectedOutput: '0' },
    ],
    hiddenCases: [
      { input: '2\n1 10', expectedOutput: '9' },
      { input: '2\n10 1', expectedOutput: '0' },
      { input: '3\n3 1 4', expectedOutput: '3' },
      { input: '6\n2 4 1 7 5 3', expectedOutput: '6' },
      { input: '5\n1 5 2 8 3', expectedOutput: '7' },
      { input: '6\n10 3 8 1 9 2', expectedOutput: '8' },
      { input: '7\n3 2 6 5 0 3 1', expectedOutput: '4' },
      { input: '5\n-5 -3 -1 -4 -2', expectedOutput: '4' },
      { input: '6\n-10 5 -3 8 -1 2', expectedOutput: '18' },
      { input: '8\n1 2 4 2 5 7 2 8', expectedOutput: '7' },
      { input: '3\n100 1 200', expectedOutput: '199' },
      { input: '4\n1000000000 -1000000000 1000000000 -1000000000', expectedOutput: '2000000000' },
      { input: '5\n5 4 3 2 1', expectedOutput: '0' },
      { input: '6\n1 6 2 7 3 8', expectedOutput: '7' },
      { input: '7\n10 9 8 7 6 5 100', expectedOutput: '95' },
      { input: '3\n-1 -2 -3', expectedOutput: '0' },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════
  // STAGE 2-2: Debris Shield Activation (Sliding Window Max Sum)
  // ═══════════════════════════════════════════════════════════════════════
  '2-2': {
    langIds: LANG_IDS,
    wrappers: {
      python: `\nimport sys\nif __name__ == "__main__":\n    data = sys.stdin.read().split()\n    n, k = int(data[0]), int(data[1])\n    debris = [int(x) for x in data[2:2+n]]\n    print(max_debris_destroyed(n, k, debris))`,
      cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\n%%USER_CODE%%\n\nint main() {\n    int n, k; cin >> n >> k;\n    vector<long long> debris(n);\n    for (int i = 0; i < n; ++i) cin >> debris[i];\n    cout << max_debris_destroyed(n, k, debris) << endl;\n    return 0;\n}`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n\n%%USER_CODE%%\n\nint main() {\n    int n, k; if(scanf("%d %d", &n, &k) != 2) return 0;\n    long long* debris = (long long*)malloc(n * sizeof(long long));\n    for (int i = 0; i < n; ++i) scanf("%lld", &debris[i]);\n    printf("%lld\\n", max_debris_destroyed(n, k, debris));\n    free(debris);\n    return 0;\n}`,
      java: `import java.util.Scanner;\n\npublic class Main {\n    %%USER_CODE%%\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), k = sc.nextInt();\n        long[] debris = new long[n];\n        for (int i = 0; i < n; i++) debris[i] = sc.nextLong();\n        System.out.println(maxDebrisDestroyed(n, k, debris));\n    }\n}`,
    },
    visibleCases: [
      { input: '7 3\n2 1 5 1 3 2 1', expectedOutput: '9' },
      { input: '5 2\n1 4 2 10 1', expectedOutput: '12' },
      { input: '3 1\n5 3 8', expectedOutput: '8' },
      { input: '5 5\n1 2 3 4 5', expectedOutput: '15' },
    ],
    hiddenCases: [
      { input: '6 2\n3 7 1 8 2 5', expectedOutput: '10' },
      { input: '4 3\n10 20 30 40', expectedOutput: '90' },
      { input: '8 4\n1 3 2 5 4 7 6 8', expectedOutput: '25' },
      { input: '6 3\n9 8 7 6 5 4', expectedOutput: '24' },
      { input: '10 3\n1 2 3 4 5 6 7 8 9 10', expectedOutput: '27' },
      { input: '5 1\n100 200 300 400 500', expectedOutput: '500' },
      { input: '7 4\n5 1 8 3 9 2 7', expectedOutput: '22' },
      { input: '6 2\n0 0 0 0 0 0', expectedOutput: '0' },
      { input: '8 3\n10 1 1 10 1 1 10 1', expectedOutput: '12' },
      { input: '5 3\n1000000000 1000000000 1000000000 1 1', expectedOutput: '3000000000' },
      { input: '4 2\n5 5 5 5', expectedOutput: '10' },
      { input: '10 5\n3 1 4 1 5 9 2 6 5 3', expectedOutput: '27' },
      { input: '6 4\n2 8 3 7 1 9', expectedOutput: '20' },
      { input: '3 2\n100 1 100', expectedOutput: '101' },
      { input: '7 2\n1 9 1 9 1 9 1', expectedOutput: '10' },
      { input: '4 1\n0 0 0 0', expectedOutput: '0' },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════
  // STAGE 2-3: Interstellar Power Grid (MST / Kruskal's)
  // ═══════════════════════════════════════════════════════════════════════
  '2-3': {
    langIds: LANG_IDS,
    wrappers: {
      python: `\nimport sys\nif __name__ == "__main__":\n    data = sys.stdin.read().split()\n    n, m = int(data[0]), int(data[1])\n    links = []\n    idx = 2\n    for _ in range(m):\n        links.append((int(data[idx]), int(data[idx+1]), int(data[idx+2])))\n        idx += 3\n    print(min_repair_cost(n, m, links))`,
      cpp: `#include <iostream>\n#include <vector>\n#include <tuple>\nusing namespace std;\n\n%%USER_CODE%%\n\nint main() {\n    int n, m; cin >> n >> m;\n    vector<tuple<int,int,long long>> links;\n    for (int i = 0; i < m; ++i) {\n        int u, v; long long w; cin >> u >> v >> w;\n        links.push_back({u, v, w});\n    }\n    cout << min_repair_cost(n, m, links) << endl;\n    return 0;\n}`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n\n%%USER_CODE%%\n\nint main() {\n    int n, m; if(scanf("%d %d", &n, &m) != 2) return 0;\n    int (*links)[3] = malloc(m * sizeof(*links));\n    for (int i = 0; i < m; i++) {\n        scanf("%d %d %d", &links[i][0], &links[i][1], &links[i][2]);\n    }\n    printf("%lld\\n", min_repair_cost(n, m, links));\n    free(links);\n    return 0;\n}`,
      java: `import java.util.*;\n\npublic class Main {\n    %%USER_CODE%%\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt();\n        int[][] links = new int[m][3];\n        for (int i = 0; i < m; i++) {\n            links[i][0] = sc.nextInt();\n            links[i][1] = sc.nextInt();\n            links[i][2] = sc.nextInt();\n        }\n        System.out.println(minRepairCost(n, m, links));\n    }\n}`,
    },
    visibleCases: [
      { input: '4 5\n1 2 3\n2 3 2\n3 4 4\n4 1 1\n1 3 5', expectedOutput: '6' },
      { input: '3 1\n1 2 5', expectedOutput: '-1' },
      { input: '2 1\n1 2 10', expectedOutput: '10' },
      { input: '1 0', expectedOutput: '0' },
    ],
    hiddenCases: [
      { input: '3 3\n1 2 1\n2 3 2\n1 3 3', expectedOutput: '3' },
      { input: '4 6\n1 2 1\n1 3 4\n1 4 3\n2 3 2\n2 4 5\n3 4 6', expectedOutput: '6' },
      { input: '5 7\n1 2 2\n1 3 3\n2 3 1\n2 4 4\n3 5 5\n4 5 6\n1 5 10', expectedOutput: '12' },
      { input: '4 0', expectedOutput: '-1' },
      { input: '3 3\n1 2 10\n2 3 20\n1 3 15', expectedOutput: '25' },
      { input: '5 4\n1 2 1\n2 3 1\n3 4 1\n4 5 1', expectedOutput: '4' },
      { input: '6 7\n1 2 5\n2 3 3\n3 4 2\n4 5 4\n5 6 1\n1 6 10\n2 5 6', expectedOutput: '15' },
      { input: '4 4\n1 2 100\n2 3 200\n3 4 300\n1 4 50', expectedOutput: '350' },
      { input: '5 10\n1 2 4\n1 3 8\n2 3 2\n2 4 5\n3 4 1\n3 5 7\n4 5 3\n1 4 10\n1 5 6\n2 5 9', expectedOutput: '10' },
      { input: '3 2\n1 2 5\n2 3 5', expectedOutput: '10' },
      { input: '6 9\n1 2 1\n2 3 2\n3 4 3\n4 5 4\n5 6 5\n1 3 10\n2 4 10\n3 5 10\n4 6 10', expectedOutput: '15' },
      { input: '2 3\n1 2 5\n1 2 3\n2 1 4', expectedOutput: '3' },
      { input: '7 6\n1 2 1\n2 3 2\n3 4 3\n4 5 4\n5 6 5\n6 7 6', expectedOutput: '21' },
      { input: '5 5\n1 2 1\n2 3 1\n3 4 1\n4 5 1\n1 5 100', expectedOutput: '4' },
      { input: '4 3\n1 2 1000000000\n2 3 1000000000\n3 4 1000000000', expectedOutput: '3000000000' },
      { input: '3 3\n1 2 1\n1 3 1\n2 3 1', expectedOutput: '2' },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════
  // STAGE 2 HIDDEN: Gravimetric Cycle Analysis (Happy Number)
  // ═══════════════════════════════════════════════════════════════════════
  'hint-2': {
    langIds: LANG_IDS,
    wrappers: {
      python: `\nimport sys\nif __name__ == "__main__":\n    n = int(sys.stdin.read().strip())\n    ans = is_happy(n)\n    print("true" if ans else "false")`,
      cpp: `#include <iostream>\nusing namespace std;\n\n%%USER_CODE%%\n\nint main() {\n    int n; if(!(cin >> n)) return 0;\n    cout << (is_happy(n) ? "true" : "false") << endl;\n    return 0;\n}`,
      c: `#include <stdio.h>\n#include <stdbool.h>\n\n%%USER_CODE%%\n\nint main() {\n    int n; if(scanf("%d", &n) != 1) return 0;\n    printf(is_happy(n) ? "true\\n" : "false\\n");\n    return 0;\n}`,
      java: `import java.util.*;\n\npublic class Main {\n    %%USER_CODE%%\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if(!sc.hasNextInt()) return;\n        int n = sc.nextInt();\n        System.out.println(isHappy(n) ? "true" : "false");\n    }\n}`,
    },
    visibleCases: [
      { input: '19', expectedOutput: 'true' },
      { input: '2', expectedOutput: 'false' },
      { input: '7', expectedOutput: 'true' },
      { input: '4', expectedOutput: 'false' },
    ],
    hiddenCases: [
      { input: '1', expectedOutput: 'true' },
      { input: '10', expectedOutput: 'true' },
      { input: '13', expectedOutput: 'true' },
      { input: '23', expectedOutput: 'true' },
      { input: '28', expectedOutput: 'true' },
      { input: '31', expectedOutput: 'true' },
      { input: '44', expectedOutput: 'true' },
      { input: '3', expectedOutput: 'false' },
      { input: '5', expectedOutput: 'false' },
      { input: '6', expectedOutput: 'false' },
      { input: '11', expectedOutput: 'false' },
      { input: '15', expectedOutput: 'false' },
      { input: '100', expectedOutput: 'true' },
      { input: '89', expectedOutput: 'false' },
      { input: '97', expectedOutput: 'true' },
      { input: '999', expectedOutput: 'false' },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════
  // STAGE 3-1: Cargo Optimization Failure (Fractional Knapsack debug)
  // ═══════════════════════════════════════════════════════════════════════
  '3-1': {
    langIds: LANG_IDS,
    wrappers: {
      python: `\nimport sys\nif __name__ == "__main__":\n    data = sys.stdin.read().split()\n    n, cap = int(data[0]), float(data[1])\n    w = [float(x) for x in data[2:2+n]]\n    v = [float(x) for x in data[2+n:2+n+n]]\n    res = maximize_cargo(w, v, n, cap)\n    if isinstance(res, float) and res.is_integer():\n        print(int(res))\n    else:\n        print(f"{res:.2f}")`,
      cpp: `#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <cstdio>\nusing namespace std;\n\n%%USER_CODE%%\n\nint main() {\n    int n; double cap;\n    cin >> n >> cap;\n    vector<double> w(n), v(n);\n    for (int i = 0; i < n; i++) cin >> w[i];\n    for (int i = 0; i < n; i++) cin >> v[i];\n    double res = maximize_cargo(w, v, n, cap);\n    if (res == (int)res) cout << (int)res << endl;\n    else printf("%.2f\\n", res);\n    return 0;\n}`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n\n%%USER_CODE%%\n\nint main() {\n    int n; double cap;\n    if(scanf("%d %lf", &n, &cap) != 2) return 0;\n    double* w = (double*)malloc(n * sizeof(double));\n    double* v = (double*)malloc(n * sizeof(double));\n    for (int i = 0; i < n; i++) scanf("%lf", &w[i]);\n    for (int i = 0; i < n; i++) scanf("%lf", &v[i]);\n    double res = maximize_cargo(w, v, n, cap);\n    if (res == (int)res) printf("%d\\n", (int)res);\n    else printf("%.2f\\n", res);\n    free(w); free(v);\n    return 0;\n}`,
      java: `import java.util.*;\n\npublic class Main {\n    %%USER_CODE%%\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(); double cap = sc.nextDouble();\n        double[] w = new double[n], v = new double[n];\n        for (int i = 0; i < n; i++) w[i] = sc.nextDouble();\n        for (int i = 0; i < n; i++) v[i] = sc.nextDouble();\n        double res = maximizeCargo(w, v, n, cap);\n        if (res == (int)res) System.out.println((int)res);\n        else System.out.printf("%.2f%n", res);\n    }\n}`,
    },
    visibleCases: [
      { input: '3 50\n10 20 30\n60 100 120', expectedOutput: '240' },
      { input: '2 50\n10 20\n60 100', expectedOutput: '160' },
      { input: '3 10\n20 30 10\n100 120 60', expectedOutput: '60' },
      { input: '1 100\n50\n200', expectedOutput: '200' },
    ],
    hiddenCases: [
      { input: '3 30\n10 20 30\n60 100 120', expectedOutput: '180' },
      { input: '4 50\n10 20 30 40\n60 100 120 150', expectedOutput: '230' },
      { input: '2 15\n10 10\n50 60', expectedOutput: '80' },
      { input: '3 25\n5 15 10\n30 90 60', expectedOutput: '150' },
      { input: '5 60\n10 20 30 40 50\n100 200 300 400 500', expectedOutput: '660' },
      { input: '3 100\n10 20 30\n60 100 120', expectedOutput: '280' },
      { input: '4 40\n15 10 25 20\n75 60 100 90', expectedOutput: '215' },
      { input: '2 5\n10 10\n100 200', expectedOutput: '100' },
      { input: '3 35\n10 20 30\n60 100 120', expectedOutput: '200' },
      { input: '1 10\n10\n100', expectedOutput: '100' },
      { input: '4 20\n5 10 15 20\n50 100 150 200', expectedOutput: '200' },
      { input: '3 15\n10 20 30\n60 100 120', expectedOutput: '110' },
      { input: '5 100\n20 30 40 10 50\n100 150 200 50 250', expectedOutput: '750' },
      { input: '2 30\n20 30\n100 150', expectedOutput: '200' },
      { input: '3 45\n10 20 30\n60 100 120', expectedOutput: '232' },
      { input: '4 70\n10 20 30 40\n60 100 120 150', expectedOutput: '352.50' },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════
  // STAGE 3-2: Navigation System Failure (Dijkstra debug)
  // ═══════════════════════════════════════════════════════════════════════
  '3-2': {
    langIds: LANG_IDS,
    wrappers: {
      python: `\nimport sys\nfrom collections import defaultdict\nif __name__ == "__main__":\n    data = sys.stdin.read().split()\n    n, m, src = int(data[0]), int(data[1]), int(data[2])\n    graph = defaultdict(list)\n    for i in range(1, n+1): graph[i] = []\n    idx = 3\n    for _ in range(m):\n        u, v, w = int(data[idx]), int(data[idx+1]), int(data[idx+2])\n        graph[u].append((v, w))\n        idx += 3\n    res = shortest_path(graph, src)\n    out = []\n    for i in range(1, n+1):\n        val = res.get(i, float('inf'))\n        out.append("-1" if val == float('inf') else str(val))\n    print(" ".join(out))`,
      cpp: `#include <iostream>\n#include <vector>\n#include <queue>\n#include <map>\nusing namespace std;\ntypedef pair<int,int> pii;\n\n%%USER_CODE%%\n\nint main() {\n    int n, m, src; cin >> n >> m >> src;\n    map<int, vector<pii>> graph;\n    for (int i = 1; i <= n; i++) graph[i] = vector<pii>();\n    for (int i = 0; i < m; i++) {\n        int u, v, w; cin >> u >> v >> w;\n        graph[u].push_back({v, w});\n    }\n    auto res = shortest_path(graph, src);\n    for (int i = 1; i <= n; i++) {\n        int val = res.count(i) ? res[i] : (int)1e9;\n        cout << (val >= (int)1e9 ? -1 : val) << (i == n ? "" : " ");\n    }\n    cout << endl;\n    return 0;\n}`,
      c: `#include <stdio.h>\n#include <stdlib.h>\n\n%%USER_CODE%%\n\nint main() {\n    int n, m, src;\n    if (scanf("%d %d %d", &n, &m, &src) != 3) return 0;\n    int (*edges)[3] = malloc(m * sizeof(*edges));\n    for(int i=0; i<m; i++) {\n        scanf("%d %d %d", &edges[i][0], &edges[i][1], &edges[i][2]);\n    }\n    int* dist = (int*)malloc((n+1) * sizeof(int));\n    shortest_path(n, m, edges, src, dist);\n    for(int i=1; i<=n; i++) {\n        int val = dist[i];\n        if (val == 1000000000) val = -1;\n        printf("%d%s", val, (i==n) ? "" : " ");\n    }\n    printf("\\n");\n    free(dist);\n    free(edges);\n    return 0;\n}`,
      java: `import java.util.*;\n\npublic class Main {\n    static class Edge { int node, weight; Edge(int n, int w) { node=n; weight=w; } }\n\n    %%USER_CODE%%\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), m = sc.nextInt(), src = sc.nextInt();\n        Map<Integer, List<Edge>> graph = new HashMap<>();\n        for (int i = 1; i <= n; i++) graph.put(i, new ArrayList<>());\n        for (int i = 0; i < m; i++) {\n            int u = sc.nextInt(), v = sc.nextInt(), w = sc.nextInt();\n            graph.get(u).add(new Edge(v, w));\n        }\n        Map<Integer,Integer> res = shortestPath(graph, src);\n        for (int i = 1; i <= n; i++) {\n            int val = res.containsKey(i) ? res.get(i) : Integer.MAX_VALUE;\n            System.out.print((val == Integer.MAX_VALUE ? -1 : val) + (i == n ? "" : " "));\n        }\n        System.out.println();\n    }\n}`,
    },
    visibleCases: [
      { input: '5 6 1\n1 2 2\n1 3 4\n2 3 1\n2 4 7\n3 5 3\n5 4 2', expectedOutput: '0 2 3 8 6' },
      { input: '4 4 1\n1 2 5\n2 3 5\n1 3 2\n3 4 1', expectedOutput: '0 5 2 3' },
      { input: '3 2 1\n1 2 3\n1 3 1', expectedOutput: '0 3 1' },
      { input: '2 1 1\n1 2 10', expectedOutput: '0 10' },
    ],
    hiddenCases: [
      { input: '4 5 1\n1 2 1\n1 3 10\n2 3 2\n2 4 5\n3 4 1', expectedOutput: '0 1 3 4' },
      { input: '5 7 1\n1 2 4\n1 3 1\n3 2 2\n2 4 3\n3 4 8\n4 5 1\n2 5 6', expectedOutput: '0 3 1 6 7' },
      { input: '3 3 2\n1 2 5\n2 3 3\n1 3 10', expectedOutput: '-1 0 3' },
      { input: '6 8 1\n1 2 7\n1 3 9\n2 3 1\n2 4 5\n3 4 2\n3 5 3\n4 6 4\n5 6 1', expectedOutput: '0 7 8 10 11 12' },
      { input: '4 3 1\n1 2 1\n2 3 1\n3 4 1', expectedOutput: '0 1 2 3' },
      { input: '5 5 1\n1 2 10\n2 3 10\n3 4 10\n4 5 10\n1 5 5', expectedOutput: '0 10 20 30 5' },
      { input: '3 0 1', expectedOutput: '0 -1 -1' },
      { input: '4 6 1\n1 2 2\n1 3 5\n2 3 1\n2 4 6\n3 4 2\n1 4 10', expectedOutput: '0 2 3 5' },
      { input: '5 4 3\n1 2 1\n2 3 2\n3 4 3\n4 5 4', expectedOutput: '-1 -1 0 3 7' },
      { input: '6 7 1\n1 2 1\n2 3 1\n3 4 1\n4 5 1\n5 6 1\n1 4 10\n1 6 100', expectedOutput: '0 1 2 3 4 5' },
      { input: '4 5 1\n1 2 3\n1 3 1\n3 2 1\n2 4 2\n3 4 5', expectedOutput: '0 2 1 4' },
      { input: '5 8 1\n1 2 10\n1 3 5\n2 4 1\n3 2 3\n3 4 9\n4 5 2\n2 5 6\n1 5 20', expectedOutput: '0 8 5 9 11' },
      { input: '3 4 1\n1 2 1\n2 3 1\n1 3 5\n2 1 1', expectedOutput: '0 1 2' },
      { input: '7 10 1\n1 2 2\n1 3 3\n2 4 1\n3 4 4\n4 5 2\n5 6 3\n6 7 1\n1 7 100\n2 5 10\n3 6 8', expectedOutput: '0 2 3 3 5 8 9' },
      { input: '4 4 1\n1 2 100\n2 3 100\n3 4 100\n1 4 250', expectedOutput: '0 100 200 250' },
      { input: '5 6 1\n1 2 1\n1 3 2\n2 4 4\n3 4 2\n4 5 1\n2 3 1', expectedOutput: '0 1 2 4 5' },
    ],
  },
  // ═══════════════════════════════════════════════════════════════════════
  // STAGE 3 HIDDEN: Core Cascade Debug (Nth Prime)
  // ═══════════════════════════════════════════════════════════════════════
  'hint-3': {
    langIds: LANG_IDS,
    wrappers: {
      python: `\nimport sys\nif __name__ == "__main__":\n    n = int(sys.stdin.read().strip())\n    ans = nth_prime(n)\n    print(str(ans))`,
      cpp: `#include <iostream>\nusing namespace std;\n\n%%USER_CODE%%\n\nint main() {\n    int n; if(!(cin >> n)) return 0;\n    cout << nth_prime(n) << endl;\n    return 0;\n}`,
      c: `#include <stdio.h>\n\n%%USER_CODE%%\n\nint main() {\n    int n; if(scanf("%d", &n) != 1) return 0;\n    printf("%d\\n", nth_prime(n));\n    return 0;\n}`,
      java: `import java.util.*;\n\npublic class Main {\n    %%USER_CODE%%\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if(!sc.hasNextInt()) return;\n        int n = sc.nextInt();\n        System.out.println(nthPrime(n));\n    }\n}`,
    },
    visibleCases: [
      { input: '3', expectedOutput: '5' },
      { input: '1', expectedOutput: '2' },
      { input: '5', expectedOutput: '11' },
      { input: '10', expectedOutput: '29' },
    ],
    hiddenCases: [
      { input: '4', expectedOutput: '7' },
      { input: '2', expectedOutput: '3' },
      { input: '6', expectedOutput: '13' },
      { input: '7', expectedOutput: '17' },
      { input: '8', expectedOutput: '19' },
      { input: '9', expectedOutput: '23' },
      { input: '11', expectedOutput: '31' },
      { input: '15', expectedOutput: '47' },
      { input: '20', expectedOutput: '71' },
      { input: '50', expectedOutput: '229' },
      { input: '100', expectedOutput: '541' },
      { input: '1000', expectedOutput: '7919' },
      { input: '123', expectedOutput: '677' },
      { input: '555', expectedOutput: '4013' },
      { input: '99', expectedOutput: '523' },
      { input: '25', expectedOutput: '97' },
    ],
  },
};

module.exports = { TEST_CASES, LANG_IDS };
