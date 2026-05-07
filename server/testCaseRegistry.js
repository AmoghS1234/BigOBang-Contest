/**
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

const TEST_CASES = {
  // ═══════════════════════════════════════════════════════════════════════
  // STAGE 1 HIDDEN PROBLEM: Pascal's Triangle
  // ═══════════════════════════════════════════════════════════════════════
  'hint-1': {
    langIds: LANG_IDS,
    wrappers: {
      python: `
import sys
import heapq
import math
from collections import defaultdict, deque, Counter

%%USER_CODE%%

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
#include <algorithm>
#include <set>
#include <map>
#include <queue>
#include <string>
#include <cmath>
#include <climits>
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
#include <string.h>
#include <stdbool.h>
#include <limits.h>
#include <math.h>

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
    visibleCases: [
          {
                "input": "5",
                "expectedOutput": "[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]]"
          },
          {
                "input": "1",
                "expectedOutput": "[[1]]"
          },
          {
                "input": "3",
                "expectedOutput": "[[1],[1,1],[1,2,1]]"
          },
          {
                "input": "2",
                "expectedOutput": "[[1],[1,1]]"
          }
    ],
    hiddenCases: [
          {
                "input": "4",
                "expectedOutput": "[[1],[1,1],[1,2,1],[1,3,3,1]]"
          },
          {
                "input": "6",
                "expectedOutput": "[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1]]"
          },
          {
                "input": "7",
                "expectedOutput": "[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1]]"
          },
          {
                "input": "8",
                "expectedOutput": "[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1]]"
          },
          {
                "input": "9",
                "expectedOutput": "[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1]]"
          },
          {
                "input": "10",
                "expectedOutput": "[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1]]"
          },
          {
                "input": "11",
                "expectedOutput": "[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1]]"
          },
          {
                "input": "12",
                "expectedOutput": "[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1],[1,11,55,165,330,462,462,330,165,55,11,1]]"
          },
          {
                "input": "13",
                "expectedOutput": "[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1],[1,11,55,165,330,462,462,330,165,55,11,1],[1,12,66,220,495,792,924,792,495,220,66,12,1]]"
          },
          {
                "input": "14",
                "expectedOutput": "[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1],[1,11,55,165,330,462,462,330,165,55,11,1],[1,12,66,220,495,792,924,792,495,220,66,12,1],[1,13,78,286,715,1287,1716,1716,1287,715,286,78,13,1]]"
          },
          {
                "input": "15",
                "expectedOutput": "[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1],[1,11,55,165,330,462,462,330,165,55,11,1],[1,12,66,220,495,792,924,792,495,220,66,12,1],[1,13,78,286,715,1287,1716,1716,1287,715,286,78,13,1],[1,14,91,364,1001,2002,3003,3432,3003,2002,1001,364,91,14,1]]"
          },
          {
                "input": "16",
                "expectedOutput": "[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1],[1,11,55,165,330,462,462,330,165,55,11,1],[1,12,66,220,495,792,924,792,495,220,66,12,1],[1,13,78,286,715,1287,1716,1716,1287,715,286,78,13,1],[1,14,91,364,1001,2002,3003,3432,3003,2002,1001,364,91,14,1],[1,15,105,455,1365,3003,5005,6435,6435,5005,3003,1365,455,105,15,1]]"
          },
          {
                "input": "17",
                "expectedOutput": "[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1],[1,11,55,165,330,462,462,330,165,55,11,1],[1,12,66,220,495,792,924,792,495,220,66,12,1],[1,13,78,286,715,1287,1716,1716,1287,715,286,78,13,1],[1,14,91,364,1001,2002,3003,3432,3003,2002,1001,364,91,14,1],[1,15,105,455,1365,3003,5005,6435,6435,5005,3003,1365,455,105,15,1],[1,16,120,560,1820,4368,8008,11440,12870,11440,8008,4368,1820,560,120,16,1]]"
          },
          {
                "input": "18",
                "expectedOutput": "[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1],[1,11,55,165,330,462,462,330,165,55,11,1],[1,12,66,220,495,792,924,792,495,220,66,12,1],[1,13,78,286,715,1287,1716,1716,1287,715,286,78,13,1],[1,14,91,364,1001,2002,3003,3432,3003,2002,1001,364,91,14,1],[1,15,105,455,1365,3003,5005,6435,6435,5005,3003,1365,455,105,15,1],[1,16,120,560,1820,4368,8008,11440,12870,11440,8008,4368,1820,560,120,16,1],[1,17,136,680,2380,6188,12376,19448,24310,24310,19448,12376,6188,2380,680,136,17,1]]"
          },
          {
                "input": "19",
                "expectedOutput": "[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1],[1,11,55,165,330,462,462,330,165,55,11,1],[1,12,66,220,495,792,924,792,495,220,66,12,1],[1,13,78,286,715,1287,1716,1716,1287,715,286,78,13,1],[1,14,91,364,1001,2002,3003,3432,3003,2002,1001,364,91,14,1],[1,15,105,455,1365,3003,5005,6435,6435,5005,3003,1365,455,105,15,1],[1,16,120,560,1820,4368,8008,11440,12870,11440,8008,4368,1820,560,120,16,1],[1,17,136,680,2380,6188,12376,19448,24310,24310,19448,12376,6188,2380,680,136,17,1],[1,18,153,816,3060,8568,18564,31824,43758,48620,43758,31824,18564,8568,3060,816,153,18,1]]"
          },
          {
                "input": "20",
                "expectedOutput": "[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1],[1,5,10,10,5,1],[1,6,15,20,15,6,1],[1,7,21,35,35,21,7,1],[1,8,28,56,70,56,28,8,1],[1,9,36,84,126,126,84,36,9,1],[1,10,45,120,210,252,210,120,45,10,1],[1,11,55,165,330,462,462,330,165,55,11,1],[1,12,66,220,495,792,924,792,495,220,66,12,1],[1,13,78,286,715,1287,1716,1716,1287,715,286,78,13,1],[1,14,91,364,1001,2002,3003,3432,3003,2002,1001,364,91,14,1],[1,15,105,455,1365,3003,5005,6435,6435,5005,3003,1365,455,105,15,1],[1,16,120,560,1820,4368,8008,11440,12870,11440,8008,4368,1820,560,120,16,1],[1,17,136,680,2380,6188,12376,19448,24310,24310,19448,12376,6188,2380,680,136,17,1],[1,18,153,816,3060,8568,18564,31824,43758,48620,43758,31824,18564,8568,3060,816,153,18,1],[1,19,171,969,3876,11628,27132,50388,75582,92378,92378,75582,50388,27132,11628,3876,969,171,19,1]]"
          }
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════
  // STAGE 2-1: Fuel Surge Stabilizer (Max Profit / Kadane variant)
  // ═══════════════════════════════════════════════════════════════════════
  '2-1': {
    langIds: LANG_IDS,
    wrappers: {
      python: `
import sys
import heapq
import math
from collections import defaultdict, deque, Counter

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
#include <algorithm>
#include <set>
#include <map>
#include <queue>
#include <string>
#include <cmath>
#include <climits>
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
#include <string.h>
#include <stdbool.h>
#include <limits.h>
#include <math.h>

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
      java: `import java.util.*;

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
    visibleCases: [
          {
                "input": "6\n7 1 5 3 6 4",
                "expectedOutput": "5"
          },
          {
                "input": "5\n7 6 4 3 1",
                "expectedOutput": "0"
          },
          {
                "input": "4\n1 2 3 4",
                "expectedOutput": "3"
          },
          {
                "input": "4\n5 5 5 5",
                "expectedOutput": "0"
          }
    ],
    hiddenCases: [
          {
                "input": "2\n1 10",
                "expectedOutput": "9"
          },
          {
                "input": "2\n10 1",
                "expectedOutput": "0"
          },
          {
                "input": "3\n3 1 4",
                "expectedOutput": "3"
          },
          {
                "input": "6\n2 4 1 7 5 3",
                "expectedOutput": "6"
          },
          {
                "input": "5\n1 5 2 8 3",
                "expectedOutput": "7"
          },
          {
                "input": "6\n10 3 8 1 9 2",
                "expectedOutput": "8"
          },
          {
                "input": "7\n3 2 6 5 0 3 1",
                "expectedOutput": "4"
          },
          {
                "input": "5\n-5 -3 -1 -4 -2",
                "expectedOutput": "4"
          },
          {
                "input": "6\n-10 5 -3 8 -1 2",
                "expectedOutput": "18"
          },
          {
                "input": "8\n1 2 4 2 5 7 2 8",
                "expectedOutput": "7"
          },
          {
                "input": "3\n100 1 200",
                "expectedOutput": "199"
          },
          {
                "input": "4\n1000000000 -1000000000 1000000000 -1000000000",
                "expectedOutput": "2000000000"
          },
          {
                "input": "5\n5 4 3 2 1",
                "expectedOutput": "0"
          },
          {
                "input": "6\n1 6 2 7 3 8",
                "expectedOutput": "7"
          },
          {
                "input": "7\n10 9 8 7 6 5 100",
                "expectedOutput": "95"
          },
          {
                "input": "3\n-1 -2 -3",
                "expectedOutput": "0"
          }
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════
  // STAGE 2-2: Debris Shield Activation (Sliding Window Max Sum)
  // ═══════════════════════════════════════════════════════════════════════
  '2-2': {
    langIds: LANG_IDS,
    wrappers: {
      python: `
import sys
import heapq
import math
from collections import defaultdict, deque, Counter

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
#include <algorithm>
#include <set>
#include <map>
#include <queue>
#include <string>
#include <cmath>
#include <climits>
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
#include <string.h>
#include <stdbool.h>
#include <limits.h>
#include <math.h>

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
      java: `import java.util.*;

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
    visibleCases: [
          {
                "input": "7 3\n2 1 5 1 3 2 1",
                "expectedOutput": "9"
          },
          {
                "input": "5 2\n1 4 2 10 1",
                "expectedOutput": "12"
          },
          {
                "input": "3 1\n5 3 8",
                "expectedOutput": "8"
          },
          {
                "input": "5 5\n1 2 3 4 5",
                "expectedOutput": "15"
          }
    ],
    hiddenCases: [
          {
                "input": "6 2\n3 7 1 8 2 5",
                "expectedOutput": "10"
          },
          {
                "input": "4 3\n10 20 30 40",
                "expectedOutput": "90"
          },
          {
                "input": "8 4\n1 3 2 5 4 7 6 8",
                "expectedOutput": "25"
          },
          {
                "input": "6 3\n9 8 7 6 5 4",
                "expectedOutput": "24"
          },
          {
                "input": "10 3\n1 2 3 4 5 6 7 8 9 10",
                "expectedOutput": "27"
          },
          {
                "input": "5 1\n100 200 300 400 500",
                "expectedOutput": "500"
          },
          {
                "input": "7 4\n5 1 8 3 9 2 7",
                "expectedOutput": "22"
          },
          {
                "input": "6 2\n0 0 0 0 0 0",
                "expectedOutput": "0"
          },
          {
                "input": "8 3\n10 1 1 10 1 1 10 1",
                "expectedOutput": "12"
          },
          {
                "input": "5 3\n1000000000 1000000000 1000000000 1 1",
                "expectedOutput": "3000000000"
          },
          {
                "input": "4 2\n5 5 5 5",
                "expectedOutput": "10"
          },
          {
                "input": "10 5\n3 1 4 1 5 9 2 6 5 3",
                "expectedOutput": "27"
          },
          {
                "input": "6 4\n2 8 3 7 1 9",
                "expectedOutput": "20"
          },
          {
                "input": "3 2\n100 1 100",
                "expectedOutput": "101"
          },
          {
                "input": "7 2\n1 9 1 9 1 9 1",
                "expectedOutput": "10"
          },
          {
                "input": "4 1\n0 0 0 0",
                "expectedOutput": "0"
          }
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════
  // STAGE 2-3: Interstellar Power Grid (MST / Kruskal's)
  // ═══════════════════════════════════════════════════════════════════════
  '2-3': {
    langIds: LANG_IDS,
    wrappers: {
      python: `
import sys
import heapq
import math
from collections import defaultdict, deque, Counter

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
#include <algorithm>
#include <set>
#include <map>
#include <queue>
#include <string>
#include <cmath>
#include <climits>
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
#include <string.h>
#include <stdbool.h>
#include <limits.h>
#include <math.h>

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
    visibleCases: [
          {
                "input": "4 5\n1 2 3\n2 3 2\n3 4 4\n4 1 1\n1 3 5",
                "expectedOutput": "6"
          },
          {
                "input": "3 1\n1 2 5",
                "expectedOutput": "-1"
          },
          {
                "input": "2 1\n1 2 10",
                "expectedOutput": "10"
          },
          {
                "input": "1 0",
                "expectedOutput": "0"
          }
    ],
    hiddenCases: [
          {
                "input": "3 3\n1 2 1\n2 3 2\n1 3 3",
                "expectedOutput": "3"
          },
          {
                "input": "4 6\n1 2 1\n1 3 4\n1 4 3\n2 3 2\n2 4 5\n3 4 6",
                "expectedOutput": "6"
          },
          {
                "input": "5 7\n1 2 2\n1 3 3\n2 3 1\n2 4 4\n3 5 5\n4 5 6\n1 5 10",
                "expectedOutput": "12"
          },
          {
                "input": "4 0",
                "expectedOutput": "-1"
          },
          {
                "input": "3 3\n1 2 10\n2 3 20\n1 3 15",
                "expectedOutput": "25"
          },
          {
                "input": "5 4\n1 2 1\n2 3 1\n3 4 1\n4 5 1",
                "expectedOutput": "4"
          },
          {
                "input": "6 7\n1 2 5\n2 3 3\n3 4 2\n4 5 4\n5 6 1\n1 6 10\n2 5 6",
                "expectedOutput": "15"
          },
          {
                "input": "4 4\n1 2 100\n2 3 200\n3 4 300\n1 4 50",
                "expectedOutput": "350"
          },
          {
                "input": "5 10\n1 2 4\n1 3 8\n2 3 2\n2 4 5\n3 4 1\n3 5 7\n4 5 3\n1 4 10\n1 5 6\n2 5 9",
                "expectedOutput": "10"
          },
          {
                "input": "3 2\n1 2 5\n2 3 5",
                "expectedOutput": "10"
          },
          {
                "input": "6 9\n1 2 1\n2 3 2\n3 4 3\n4 5 4\n5 6 5\n1 3 10\n2 4 10\n3 5 10\n4 6 10",
                "expectedOutput": "15"
          },
          {
                "input": "2 3\n1 2 5\n1 2 3\n2 1 4",
                "expectedOutput": "3"
          },
          {
                "input": "7 6\n1 2 1\n2 3 2\n3 4 3\n4 5 4\n5 6 5\n6 7 6",
                "expectedOutput": "21"
          },
          {
                "input": "5 5\n1 2 1\n2 3 1\n3 4 1\n4 5 1\n1 5 100",
                "expectedOutput": "4"
          },
          {
                "input": "4 3\n1 2 1000000000\n2 3 1000000000\n3 4 1000000000",
                "expectedOutput": "3000000000"
          },
          {
                "input": "3 3\n1 2 1\n1 3 1\n2 3 1",
                "expectedOutput": "2"
          }
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════
  // STAGE 2 HIDDEN: Gravimetric Cycle Analysis (Happy Number)
  // ═══════════════════════════════════════════════════════════════════════
  'hint-2': {
    langIds: LANG_IDS,
    wrappers: {
      python: `
import sys
import heapq
import math
from collections import defaultdict, deque, Counter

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
#include <vector>
#include <algorithm>
#include <set>
#include <unordered_set>
#include <map>
#include <queue>
#include <string>
#include <cmath>
#include <climits>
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
#include <stdlib.h>
#include <string.h>
#include <stdbool.h>
#include <limits.h>
#include <math.h>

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
    visibleCases: [
          {
                "input": "19",
                "expectedOutput": "true"
          },
          {
                "input": "2",
                "expectedOutput": "false"
          },
          {
                "input": "7",
                "expectedOutput": "true"
          },
          {
                "input": "4",
                "expectedOutput": "false"
          }
    ],
    hiddenCases: [
          {
                "input": "1",
                "expectedOutput": "true"
          },
          {
                "input": "10",
                "expectedOutput": "true"
          },
          {
                "input": "13",
                "expectedOutput": "true"
          },
          {
                "input": "23",
                "expectedOutput": "true"
          },
          {
                "input": "28",
                "expectedOutput": "true"
          },
          {
                "input": "31",
                "expectedOutput": "true"
          },
          {
                "input": "44",
                "expectedOutput": "true"
          },
          {
                "input": "3",
                "expectedOutput": "false"
          },
          {
                "input": "5",
                "expectedOutput": "false"
          },
          {
                "input": "6",
                "expectedOutput": "false"
          },
          {
                "input": "11",
                "expectedOutput": "false"
          },
          {
                "input": "15",
                "expectedOutput": "false"
          },
          {
                "input": "100",
                "expectedOutput": "true"
          },
          {
                "input": "89",
                "expectedOutput": "false"
          },
          {
                "input": "97",
                "expectedOutput": "true"
          },
          {
                "input": "999",
                "expectedOutput": "false"
          }
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════
  // STAGE 3 HIDDEN PROBLEM: Sector Coordinate Decoder (Excel Column Number)
  // ═══════════════════════════════════════════════════════════════════════
  'hint-3': {
    langIds: LANG_IDS,
    wrappers: {
      python: `
import sys
import heapq
import math
from collections import defaultdict, deque, Counter

if __name__ == "__main__":
    data = sys.stdin.read().split()
    idx = 0
    T = int(data[idx]); idx += 1
    for _t in range(T):
        s = data[idx]; idx += 1
        ans = decode_sector(s)
        print(ans)
        print("---CASE_END---")`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
#include <set>
#include <map>
#include <queue>
#include <string>
#include <cmath>
#include <climits>
using namespace std;

%%USER_CODE%%

int main() {
    int T; cin >> T;
    for(int t=0; t<T; t++){
        string s; cin >> s;
        cout << decode_sector(s) << endl;
        cout << "---CASE_END---" << endl;
    }
    return 0;
}`,
      c: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdbool.h>
#include <limits.h>
#include <math.h>

%%USER_CODE%%

int main() {
    int T; scanf("%d", &T);
    for(int t=0; t<T; t++){
        char s[20]; scanf("%s", s);
        printf("%d\\n", decode_sector(s));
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
            String s = sc.next();
            System.out.println(decodeSector(s));
            System.out.println("---CASE_END---");
        }
    }
}`,
    },
    visibleCases: [
          {
                "input": "A",
                "expectedOutput": "1"
          },
          {
                "input": "AB",
                "expectedOutput": "28"
          },
          {
                "input": "ZY",
                "expectedOutput": "701"
          },
          {
                "input": "Z",
                "expectedOutput": "26"
          }
    ],
    hiddenCases: [
          {
                "input": "B",
                "expectedOutput": "2"
          },
          {
                "input": "AA",
                "expectedOutput": "27"
          },
          {
                "input": "AZ",
                "expectedOutput": "52"
          },
          {
                "input": "BA",
                "expectedOutput": "53"
          },
          {
                "input": "ZZ",
                "expectedOutput": "702"
          },
          {
                "input": "AAA",
                "expectedOutput": "703"
          },
          {
                "input": "ABC",
                "expectedOutput": "731"
          },
          {
                "input": "XYZ",
                "expectedOutput": "16900"
          },
          {
                "input": "FXSHRXW",
                "expectedOutput": "2147483647"
          },
          {
                "input": "M",
                "expectedOutput": "13"
          },
          {
                "input": "ABA",
                "expectedOutput": "729"
          },
          {
                "input": "ZAZ",
                "expectedOutput": "17628"
          },
          {
                "input": "C",
                "expectedOutput": "3"
          },
          {
                "input": "YZ",
                "expectedOutput": "676"
          },
          {
                "input": "CAB",
                "expectedOutput": "2056"
          },
          {
                "input": "BZ",
                "expectedOutput": "78"
          }
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════
  // STAGE 3-1: Cargo Optimization Failure (Fractional Knapsack debug)
  // ═══════════════════════════════════════════════════════════════════════
  '3-1': {
    langIds: LANG_IDS,
    wrappers: {
      python: `
import sys
import heapq
import math
from collections import defaultdict, deque, Counter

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
        if res == int(res):
            print(int(res))
        else:
            print(f"{res:.2f}")
        print("---CASE_END---")`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
#include <set>
#include <map>
#include <queue>
#include <string>
#include <cmath>
#include <climits>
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
#include <string.h>
#include <stdbool.h>
#include <limits.h>
#include <math.h>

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
    visibleCases: [
          {
                "input": "3 50\n10 20 30\n60 100 120",
                "expectedOutput": "240"
          },
          {
                "input": "2 50\n10 20\n60 100",
                "expectedOutput": "160"
          },
          {
                "input": "3 10\n20 30 10\n100 120 60",
                "expectedOutput": "60"
          },
          {
                "input": "1 100\n50\n200",
                "expectedOutput": "200"
          }
    ],
    hiddenCases: [
          {
                "input": "3 30\n10 20 30\n60 100 120",
                "expectedOutput": "160"
          },
          {
                "input": "4 50\n10 20 30 40\n60 100 120 150",
                "expectedOutput": "240"
          },
          {
                "input": "2 15\n10 10\n50 60",
                "expectedOutput": "85"
          },
          {
                "input": "3 25\n5 15 10\n30 90 60",
                "expectedOutput": "150"
          },
          {
                "input": "5 60\n10 20 30 40 50\n100 200 300 400 500",
                "expectedOutput": "600"
          },
          {
                "input": "3 100\n10 20 30\n60 100 120",
                "expectedOutput": "280"
          },
          {
                "input": "4 40\n15 10 25 20\n75 60 100 90",
                "expectedOutput": "202.50"
          },
          {
                "input": "2 5\n10 10\n100 200",
                "expectedOutput": "100"
          },
          {
                "input": "3 35\n10 20 30\n60 100 120",
                "expectedOutput": "180"
          },
          {
                "input": "1 10\n10\n100",
                "expectedOutput": "100"
          },
          {
                "input": "4 20\n5 10 15 20\n50 100 150 200",
                "expectedOutput": "200"
          },
          {
                "input": "3 15\n10 20 30\n60 100 120",
                "expectedOutput": "85"
          },
          {
                "input": "5 100\n20 30 40 10 50\n100 150 200 50 250",
                "expectedOutput": "500"
          },
          {
                "input": "2 30\n20 30\n100 150",
                "expectedOutput": "150"
          },
          {
                "input": "3 45\n10 20 30\n60 100 120",
                "expectedOutput": "220"
          },
          {
                "input": "4 70\n10 20 30 40\n60 100 120 150",
                "expectedOutput": "317.50"
          }
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════
  // STAGE 3-2: Navigation System Failure (Dijkstra debug)
  // ═══════════════════════════════════════════════════════════════════════
  '3-2': {
    langIds: LANG_IDS,
    wrappers: {
      python: `
import sys
import heapq
import math
from collections import defaultdict, deque, Counter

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
#include <algorithm>
#include <set>
#include <unordered_set>
#include <map>
#include <unordered_map>
#include <queue>
#include <string>
#include <cmath>
#include <climits>
#include <functional>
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
#include <string.h>
#include <stdbool.h>
#include <limits.h>
#include <math.h>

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
    visibleCases: [
          {
                "input": "5 6 1\n1 2 2\n1 3 4\n2 3 1\n2 4 7\n3 5 3\n5 4 2",
                "expectedOutput": "0 2 3 8 6"
          },
          {
                "input": "4 4 1\n1 2 5\n2 3 5\n1 3 2\n3 4 1",
                "expectedOutput": "0 5 2 3"
          },
          {
                "input": "3 2 1\n1 2 3\n1 3 1",
                "expectedOutput": "0 3 1"
          },
          {
                "input": "2 1 1\n1 2 10",
                "expectedOutput": "0 10"
          }
    ],
    hiddenCases: [
          {
                "input": "4 5 1\n1 2 1\n1 3 10\n2 3 2\n2 4 5\n3 4 1",
                "expectedOutput": "0 1 3 4"
          },
          {
                "input": "5 7 1\n1 2 4\n1 3 1\n3 2 2\n2 4 3\n3 4 8\n4 5 1\n2 5 6",
                "expectedOutput": "0 3 1 6 7"
          },
          {
                "input": "3 3 2\n1 2 5\n2 3 3\n1 3 10",
                "expectedOutput": "-1 0 3"
          },
          {
                "input": "6 8 1\n1 2 7\n1 3 9\n2 3 1\n2 4 5\n3 4 2\n3 5 3\n4 6 4\n5 6 1",
                "expectedOutput": "0 7 8 10 11 12"
          },
          {
                "input": "4 3 1\n1 2 1\n2 3 1\n3 4 1",
                "expectedOutput": "0 1 2 3"
          },
          {
                "input": "5 5 1\n1 2 10\n2 3 10\n3 4 10\n4 5 10\n1 5 5",
                "expectedOutput": "0 10 20 30 5"
          },
          {
                "input": "3 0 1",
                "expectedOutput": "0 -1 -1"
          },
          {
                "input": "4 6 1\n1 2 2\n1 3 5\n2 3 1\n2 4 6\n3 4 2\n1 4 10",
                "expectedOutput": "0 2 3 5"
          },
          {
                "input": "5 4 3\n1 2 1\n2 3 2\n3 4 3\n4 5 4",
                "expectedOutput": "-1 -1 0 3 7"
          },
          {
                "input": "6 7 1\n1 2 1\n2 3 1\n3 4 1\n4 5 1\n5 6 1\n1 4 10\n1 6 100",
                "expectedOutput": "0 1 2 3 4 5"
          },
          {
                "input": "4 5 1\n1 2 3\n1 3 1\n3 2 1\n2 4 2\n3 4 5",
                "expectedOutput": "0 2 1 4"
          },
          {
                "input": "5 8 1\n1 2 10\n1 3 5\n2 4 1\n3 2 3\n3 4 9\n4 5 2\n2 5 6\n1 5 20",
                "expectedOutput": "0 8 5 9 11"
          },
          {
                "input": "3 4 1\n1 2 1\n2 3 1\n1 3 5\n2 1 1",
                "expectedOutput": "0 1 2"
          },
          {
                "input": "7 10 1\n1 2 2\n1 3 3\n2 4 1\n3 4 4\n4 5 2\n5 6 3\n6 7 1\n1 7 100\n2 5 10\n3 6 8",
                "expectedOutput": "0 2 3 3 5 8 9"
          },
          {
                "input": "4 4 1\n1 2 100\n2 3 100\n3 4 100\n1 4 250",
                "expectedOutput": "0 100 200 250"
          },
          {
                "input": "5 6 1\n1 2 1\n1 3 2\n2 4 4\n3 4 2\n4 5 1\n2 3 1",
                "expectedOutput": "0 1 2 4 5"
          }
    ],
  },

};

module.exports = { TEST_CASES, LANG_IDS };
