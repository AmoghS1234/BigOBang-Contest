export const STAGES = [
  {
    id: 1,
    name: 'Diagnostics',
    subtitle: 'Complexity Analysis',
    description: "Analyze algorithms to identify best and worst case performance. This data is critical for the ship's auto-pilot calibration.",
    storyIntro: "[SYSTEMS CRITICAL] Multiple sub-system failures detected across the primary grid. Science Officer Vance and Flight Engineer Ramirez are requesting immediate assistance. Analyze the diagnostic routines and identify the exact inputs causing performance anomalies. Check the Operations Manual if you need to remember the standard thresholds.",
    problems: [
      {
        id: '1-1',
        title: 'Thermal Grid Calibration',
        difficulty: 'easy',
        hint: 'Consider what happens when the array is already sorted in descending order vs ascending order. Which one causes the inner while loop to execute more?',
        story: "[URGENT] SCIENCE OFFICER VANCE: The primary thermal grid is overheating. Our cooling system scans the memory segmentation blocks to dissipate heat, but the monitoring loop is eating up all our CPU cycles. I need you to find the exact thermal signatures that are causing the loop to run perfectly, and the ones causing it to spiral into a worst-case scenario.",
        task: "Given the calibrate_thermal_grid subroutine, provide two arrays of exactly 5 integers and analyze the time & space complexity:\n\n• Best-Case Input: An array that causes the inner loop to skip execution as much as possible, resulting in absolute minimum cycles.\n\n• Worst-Case Input: An array that forces the inner loop to run to its absolute maximum limit.\n\nFor each case, select the Big-O time complexity and space complexity from the dropdowns.",
        code: {
          python: `def calibrate_thermal_grid(signatures):
    n = len(signatures)
    for base_idx in range(n):
        scan_idx = base_idx
        while scan_idx < n and signatures[scan_idx] >= signatures[base_idx]:
            scan_idx += 1`,
          c: `#include <stdio.h>\n\nvoid calibrate_thermal_grid(int* signatures, int n) {\n    for (int base_idx = 0; base_idx < n; base_idx++) {\n        int scan_idx = base_idx;\n        while (scan_idx < n && signatures[scan_idx] >= signatures[base_idx]) {\n            scan_idx++;\n        }\n    }\n}`,
          cpp: `#include <vector>
using namespace std;

void calibrate_thermal_grid(vector<int>& signatures) {
    int n = signatures.size();
    for (int base_idx = 0; base_idx < n; base_idx++) {
        int scan_idx = base_idx;
        while (scan_idx < n && signatures[scan_idx] >= signatures[base_idx]) {
            scan_idx++;
        }
    }
}`,
          java: `public class Main {
    public static void calibrateThermalGrid(int[] signatures) {
        int n = signatures.length;
        for (int baseIdx = 0; baseIdx < n; baseIdx++) {
            int scanIdx = baseIdx;
            while (scanIdx < n && signatures[scanIdx] >= signatures[baseIdx]) {
                scanIdx++;
            }
        }
    }
}`,
        },
        answerTemplate: null,
        verification: {
          mode: 'server',
          fields: ['best_case', 'best_complexity', 'best_space', 'worst_case', 'worst_complexity', 'worst_space'],
          submitKeys: { best_case: 'bestCase', worst_case: 'worstCase', best_complexity: 'bestComplexity', worst_complexity: 'worstComplexity', best_space: 'bestSpace', worst_space: 'worstSpace' },
          fieldConfig: {
            best_case: { type: 'array', size: 5, label: 'Best-Case Input', placeholder: 'Enter 5 integers separated by commas' },
            best_complexity: { type: 'select', label: 'Best-Case Time Complexity', options: ['O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n!)'] },
            best_space: { type: 'select', label: 'Best-Case Space Complexity', options: ['O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n!)'] },
            worst_case: { type: 'array', size: 5, label: 'Worst-Case Input', placeholder: 'Enter 5 integers separated by commas' },
            worst_complexity: { type: 'select', label: 'Worst-Case Time Complexity', options: ['O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n!)'] },
            worst_space: { type: 'select', label: 'Worst-Case Space Complexity', options: ['O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n!)'] },
          },
        },
      },
      {
        id: '1-2',
        title: 'Frequency Array Partitioning',
        difficulty: 'medium',
        hint: "Look at how reference_freq is chosen. It always picks the very first packet. What happens if the packets arrive perfectly sorted (ascending or descending)?",
        story: "[COMM LINK DEGRADED] FLIGHT ENGINEER RAMIREZ: We are trying to route distress signals through the ship's decentralized frequency network, but the alignment algorithm is hanging. It's using an isolation method that locks onto the very first frequency it reads in a sector. We need to know what specific packet arrival order is triggering a fatal bottleneck.",
        task: "Given the align_comms_array algorithm, provide an array of exactly 5 unique integers (representing packet frequencies) that will force the algorithm into its absolute worst-case cycle time.\n\nFormat your answer as a comma-separated list like: 5, 4, 3, 2, 1",
        code: {
          python: `def align_comms_array(signals, start_node, end_node):
    if start_node < end_node:
        sync_point = isolate_frequency(signals, start_node, end_node)
        align_comms_array(signals, start_node, sync_point - 1)
        align_comms_array(signals, sync_point + 1, end_node)

def isolate_frequency(signals, start_node, end_node):
    reference_freq = signals[start_node]
    boundary = start_node + 1
    for current_node in range(start_node + 1, end_node + 1):
        if signals[current_node] < reference_freq:
            signals[current_node], signals[boundary] = signals[boundary], signals[current_node]
            boundary += 1
    signals[start_node], signals[boundary - 1] = signals[boundary - 1], signals[start_node]
    return boundary - 1`,
          c: `#include <stdio.h>\n\nvoid swap(int* a, int* b) {\n    int temp = *a;\n    *a = *b;\n    *b = temp;\n}\n\nint isolate_frequency(int* signals, int start_node, int end_node) {\n    int reference_freq = signals[start_node];\n    int boundary = start_node + 1;\n    for (int current_node = start_node + 1; current_node <= end_node; current_node++) {\n        if (signals[current_node] < reference_freq) {\n            swap(&signals[current_node], &signals[boundary]);\n            boundary++;\n        }\n    }\n    swap(&signals[start_node], &signals[boundary - 1]);\n    return boundary - 1;\n}\n\nvoid align_comms_array(int* signals, int start_node, int end_node) {\n    if (start_node < end_node) {\n        int sync_point = isolate_frequency(signals, start_node, end_node);\n        align_comms_array(signals, start_node, sync_point - 1);\n        align_comms_array(signals, sync_point + 1, end_node);\n    }\n}`,
          cpp: `#include <vector>
#include <algorithm>
using namespace std;

int isolate_frequency(vector<int>& signals, int start_node, int end_node) {
    int reference_freq = signals[start_node];
    int boundary = start_node + 1;
    for (int current_node = start_node + 1; current_node <= end_node; current_node++) {
        if (signals[current_node] < reference_freq) {
            swap(signals[current_node], signals[boundary]);
            boundary++;
        }
    }
    swap(signals[start_node], signals[boundary - 1]);
    return boundary - 1;
}

void align_comms_array(vector<int>& signals, int start_node, int end_node) {
    if (start_node < end_node) {
        int sync_point = isolate_frequency(signals, start_node, end_node);
        align_comms_array(signals, start_node, sync_point - 1);
        align_comms_array(signals, sync_point + 1, end_node);
    }
}`,
          java: `public class Main {
    private static int isolateFrequency(int[] signals, int startNode, int endNode) {
        int referenceFreq = signals[startNode];
        int boundary = startNode + 1;
        for (int currentNode = startNode + 1; currentNode <= endNode; currentNode++) {
            if (signals[currentNode] < referenceFreq) {
                int temp = signals[currentNode];
                signals[currentNode] = signals[boundary];
                signals[boundary] = temp;
                boundary++;
            }
        }
        int temp = signals[startNode];
        signals[startNode] = signals[boundary - 1];
        signals[boundary - 1] = temp;
        return boundary - 1;
    }

    public static void alignCommsArray(int[] signals, int startNode, int endNode) {
        if (startNode < endNode) {
            int syncPoint = isolateFrequency(signals, startNode, endNode);
            alignCommsArray(signals, startNode, syncPoint - 1);
            alignCommsArray(signals, syncPoint + 1, endNode);
        }
    }
}`,
        },
        answerTemplate: null,
        verification: {
          mode: 'server',
          fields: ['worst_case', 'worst_complexity', 'worst_space'],
          submitKeys: { worst_case: 'worstCase', worst_complexity: 'worstComplexity', worst_space: 'worstSpace' },
          fieldConfig: {
            worst_case: { type: 'array', size: 5, label: 'Worst-Case Input', placeholder: 'Enter 5 integers separated by commas' },
            worst_complexity: { type: 'select', label: 'Worst-Case Time Complexity', options: ['O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n!)'] },
            worst_space: { type: 'select', label: 'Worst-Case Space Complexity', options: ['O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n!)'] },
          },
        },
      },
      {
        id: 'hint-1',
        title: 'Shield Harmonics Calibration',
        difficulty: 'easy',
        isHidden: true,
        hint: 'Rows are built by summing adjacent values from the previous row.',
        story: '[BROADCAST HINT] ALIEN ENCRYPTOR INTERCEPTED: "The shuttle\'s shield layers must be calibrated using Pascal\'s Triangle harmonics. Each number in the harmonic pattern is the sum of the two directly above it."',
        task: `Given an integer \`numRows\`, return the first \`numRows\` of Shield Harmonics (Pascal's triangle).

Example 1:
Input: numRows = 5
Output: [[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]]

Example 2:
Input: numRows = 1
Output: [[1]]`,
        code: null,
        answerTemplate: {
          python: `def generate_harmonics(numRows):\n    pass`,
          cpp: `#include <vector>\nusing namespace std;\n\nvector<vector<int>> generate_harmonics(int numRows) {\n    return {};\n}`,
          c: `#include <stdlib.h>\n\n/**\n * Return an array of arrays of size *returnSize.\n * The sizes of the arrays are returned as *returnColumnSizes array.\n * Note: Both returned array and *columnSizes array must be malloced, assume caller calls free().\n */\nint** generate_harmonics(int numRows, int* returnSize, int** returnColumnSizes) {\n    return NULL;\n}`,
          java: `import java.util.*;\n\npublic class Main {\n    public static List<List<Integer>> generateHarmonics(int numRows) {\n        return null;\n    }\n}`,
        },
        judge0Wrapper: {
          python: `\nimport sys\nif __name__ == "__main__":\n    n = int(sys.stdin.read().strip())\n    ans = generate_harmonics(n)\n    print(str(ans).replace(" ", ""))`,
          cpp: `#include <iostream>\n#include <vector>\nusing namespace std;\n\n%%USER_CODE%%\n\nint main() {\n    int n; if(!(cin >> n)) return 0;\n    vector<vector<int>> ans = generate_harmonics(n);\n    cout << "[";\n    for(int i=0; i<ans.size(); i++){\n        cout << "[";\n        for(int j=0; j<ans[i].size(); j++){\n            cout << ans[i][j];\n            if(j < ans[i].size()-1) cout << ",";\n        }\n        cout << "]";\n        if(i < ans.size()-1) cout << ",";\n    }\n    cout << "]" << endl;\n    return 0;\n}`,
          c: `#include <stdio.h>\n#include <stdlib.h>\n\n%%USER_CODE%%\n\nint main() {\n    int n; if(scanf("%d", &n) != 1) return 0;\n    int rs;\n    int* rcs = NULL;\n    int** ans = generate_harmonics(n, &rs, &rcs);\n    printf("[");\n    for(int i=0; i<rs; i++){\n        printf("[");\n        for(int j=0; j<rcs[i]; j++){\n            printf("%d", ans[i][j]);\n            if(j < rcs[i]-1) printf(",");\n        }\n        printf("]");\n        if(i < rs-1) printf(",");\n    }\n    printf("]\\n");\n    return 0;\n}`,
          java: `import java.util.*;\n\npublic class Main {\n    %%USER_CODE%%\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if(!sc.hasNextInt()) return;\n        int n = sc.nextInt();\n        List<List<Integer>> ans = generateHarmonics(n);\n        System.out.print("[");\n        for(int i=0; i<ans.size(); i++){\n            System.out.print("[");\n            for(int j=0; j<ans.get(i).size(); j++){\n                System.out.print(ans.get(i).get(j));\n                if(j < ans.get(i).size()-1) System.out.print(",");\n            }\n            System.out.print("]");\n            if(i < ans.size()-1) System.out.print(",");\n        }\n        System.out.println("]");\n    }\n}`,
        },
        verification: {
          mode: 'judge0',
          testCases: [
            { input: '5', expectedOutput: '[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]]' },
            { input: '1', expectedOutput: '[[1]]' },
          ],
        },
      },
    ],
  },
  {
    id: 2,
    name: 'Core Reboot',
    subtitle: 'Problem Solving',
    description: 'Write solutions to restore critical sub-systems. These are the algorithms that will bring the ship back online.',
    storyIntro: '[PRIORITY ALPHA — BRIDGE COMM] Chief Science Officer Vance: "Core systems are dark. Propulsion is gone, the forward shield array is offline, and our power grid is fragmented. We need working code — not theory. Get it done, crew."',
    problems: [
      {
        id: '2-1',
        title: 'Fuel Surge Stabilizer',
        difficulty: 'medium',
        hint: 'Track the minimum pressure reading seen so far as you scan left to right. At each step, the maximum possible surge ending here is current_reading minus that minimum. Keep a running global maximum.',
        story: '[FUEL SYSTEMS — CRITICAL] FLIGHT ENGINEER RAMIREZ: "The shuttle\'s fuel system logs pressure readings over time. We\'re seeing sudden surges that could rupture the internal pipelines. I need you to find the maximum pressure surge — the biggest jump where a higher reading comes AFTER a lower one."',
        task: `Analyze the fuel pressure log and determine the maximum surge.

A "surge" is defined as readings[j] - readings[i] where j > i.

Input:
• First line: integer n
• Second line: n integers a₁, a₂, ..., aₙ

Output:
• Print a single integer — the maximum surge

Constraints:
• 2 ≤ n ≤ 2×10⁵
• -10⁹ ≤ aᵢ ≤ 10⁹

Example:
Input: 6 / 7 1 5 3 6 4
Output: 5`,
        code: null,
        answerTemplate: {
          python: `def max_fuel_surge(n, readings):
    pass`,
          cpp: `long long max_fuel_surge(int n, vector<long long>& readings) {
    return 0;
}`,
          c: `long long max_fuel_surge(int n, long long* readings) {\n    return 0;\n}`,
          java: `public static long maxFuelSurge(int n, long[] readings) {
    return 0;
}`,
        },
        judge0Wrapper: {
          python: `
import sys
if __name__ == "__main__":
    data = sys.stdin.read().split()
    n = int(data[0])
    readings = [int(x) for x in data[1:1+n]]
    print(max_fuel_surge(n, readings))`,
          cpp: `#include <iostream>
#include <vector>
using namespace std;

%%USER_CODE%%

int main() {
    int n; cin >> n;
    vector<long long> readings(n);
    for (int i = 0; i < n; ++i) cin >> readings[i];
    cout << max_fuel_surge(n, readings) << endl;
    return 0;
}`,
          c: `#include <stdio.h>\n#include <stdlib.h>\n\n%%USER_CODE%%\n\nint main() {\n    int n; if(scanf("%d", &n) != 1) return 0;\n    long long* readings = (long long*)malloc(n * sizeof(long long));\n    for (int i = 0; i < n; ++i) scanf("%lld", &readings[i]);\n    printf("%lld\\n", max_fuel_surge(n, readings));\n    free(readings);\n    return 0;\n}`,
          java: `import java.util.Scanner;

public class Main {
    %%USER_CODE%%

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long[] readings = new long[n];
        for (int i = 0; i < n; i++) readings[i] = sc.nextLong();
        System.out.println(maxFuelSurge(n, readings));
    }
}`,
        },
        verification: {
          mode: 'judge0',
          testCases: [
            { input: '6\n7 1 5 3 6 4', expectedOutput: '5' },
            { input: '5\n7 6 4 3 1', expectedOutput: '0' },
            { input: '4\n1 2 3 4', expectedOutput: '3' },
          ],
        },
      },
      {
        id: '2-2',
        title: 'Debris Shield Activation',
        difficulty: 'medium',
        hint: 'This is a sliding window problem. Compute the sum of the first k elements, then slide the window: add the next element and remove the leftmost. Track the maximum sum across all windows.',
        story: '[SHIELD ARRAY — OFFLINE] SCIENCE OFFICER VANCE: "Our forward deflector shield can only be activated for exactly k consecutive time units. The sensor array is streaming debris density data: each time unit has a count of incoming debris. I need the optimal activation window — the k consecutive time units where we obliterate the maximum amount of debris."',
        task: `Find the optimal shield activation window to destroy maximum debris.

Input:
• First line: two integers n and k
• Second line: n integers a₁, a₂, ..., aₙ

Output:
• Print a single integer — maximum debris destroyed

Constraints:
• 1 ≤ k ≤ n ≤ 2×10⁵
• 0 ≤ aᵢ ≤ 10⁹

Example:
Input: 7 3 / 2 1 5 1 3 2 1
Output: 9`,
        code: null,
        answerTemplate: {
          python: `def max_debris_destroyed(n, k, debris):
    pass`,
          cpp: `long long max_debris_destroyed(int n, int k, vector<long long>& debris) {
    return 0;
}`,
          c: `long long max_debris_destroyed(int n, int k, long long* debris) {\n    return 0;\n}`,
          java: `public static long maxDebrisDestroyed(int n, int k, long[] debris) {
    return 0;
}`,
        },
        judge0Wrapper: {
          python: `
import sys
if __name__ == "__main__":
    data = sys.stdin.read().split()
    n, k = int(data[0]), int(data[1])
    debris = [int(x) for x in data[2:2+n]]
    print(max_debris_destroyed(n, k, debris))`,
          cpp: `#include <iostream>
#include <vector>
using namespace std;

%%USER_CODE%%

int main() {
    int n, k; cin >> n >> k;
    vector<long long> debris(n);
    for (int i = 0; i < n; ++i) cin >> debris[i];
    cout << max_debris_destroyed(n, k, debris) << endl;
    return 0;
}`,
          c: `#include <stdio.h>\n#include <stdlib.h>\n\n%%USER_CODE%%\n\nint main() {\n    int n, k; if(scanf("%d %d", &n, &k) != 2) return 0;\n    long long* debris = (long long*)malloc(n * sizeof(long long));\n    for (int i = 0; i < n; ++i) scanf("%lld", &debris[i]);\n    printf("%lld\\n", max_debris_destroyed(n, k, debris));\n    free(debris);\n    return 0;\n}`,
          java: `import java.util.Scanner;

public class Main {
    %%USER_CODE%%

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), k = sc.nextInt();
        long[] debris = new long[n];
        for (int i = 0; i < n; i++) debris[i] = sc.nextLong();
        System.out.println(maxDebrisDestroyed(n, k, debris));
    }
}`,
        },
        verification: {
          mode: 'judge0',
          testCases: [
            { input: '7 3\n2 1 5 1 3 2 1', expectedOutput: '9' },
            { input: '5 2\n1 4 2 10 1', expectedOutput: '12' },
            { input: '3 1\n5 3 8', expectedOutput: '8' },
          ],
        },
      },
      {
        id: '2-3',
        title: 'Interstellar Power Grid',
        difficulty: 'hard',
        hint: "This is a Minimum Spanning Tree problem. Sort all links by cost and use Union-Find (Disjoint Set Union) to greedily add the cheapest link that connects two previously disconnected systems. If you can't connect all n systems, return -1.",
        story: '[POWER GRID — FRAGMENTED] SCIENCE OFFICER VANCE: "This is the big one. The shuttle\'s systems are connected through energy links, but the grid took heavy damage. Each link has a repair cost. Calculate the absolute minimum total repair cost to reconnect ALL systems. If it\'s physically impossible, report it immediately."',
        task: `Determine the minimum total cost to connect all systems.

Input:
• First line: two integers n and m
• Next m lines: three integers u, v, w — link between u and v with cost w

Output:
• Print a single integer — minimum cost, or -1 if impossible

Constraints:
• 1 ≤ n ≤ 2×10⁵, 0 ≤ m ≤ 2×10⁵
• 1 ≤ u, v ≤ n, 1 ≤ w ≤ 10⁹

Example:
Input: 4 5 / 1 2 3 / 2 3 2 / 3 4 4 / 4 1 1 / 1 3 5
Output: 6`,
        code: null,
        answerTemplate: {
          python: `def min_repair_cost(n, m, links):
    pass`,
          cpp: `long long min_repair_cost(int n, int m, vector<tuple<int,int,long long>>& links) {
    return -1;
}`,
          c: `long long min_repair_cost(int n, int m, int links[][3]) {\n    return -1;\n}`,
          java: `public static long minRepairCost(int n, int m, int[][] links) {
    return -1;
}`,
        },
        judge0Wrapper: {
          python: `
import sys
if __name__ == "__main__":
    data = sys.stdin.read().split()
    n, m = int(data[0]), int(data[1])
    links = []
    idx = 2
    for _ in range(m):
        links.append((int(data[idx]), int(data[idx+1]), int(data[idx+2])))
        idx += 3
    print(min_repair_cost(n, m, links))`,
          cpp: `#include <iostream>
#include <vector>
#include <tuple>
using namespace std;

%%USER_CODE%%

int main() {
    int n, m; cin >> n >> m;
    vector<tuple<int,int,long long>> links;
    for (int i = 0; i < m; ++i) {
        int u, v; long long w; cin >> u >> v >> w;
        links.push_back({u, v, w});
    }
    cout << min_repair_cost(n, m, links) << endl;
    return 0;
}`,
          c: `#include <stdio.h>\n#include <stdlib.h>\n\n%%USER_CODE%%\n\nint main() {\n    int n, m; if(scanf("%d %d", &n, &m) != 2) return 0;\n    int (*links)[3] = malloc(m * sizeof(*links));\n    for (int i = 0; i < m; i++) {\n        scanf("%d %d %d", &links[i][0], &links[i][1], &links[i][2]);\n    }\n    printf("%lld\\n", min_repair_cost(n, m, links));\n    free(links);\n    return 0;\n}`,
          java: `import java.util.*;

public class Main {
    %%USER_CODE%%

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), m = sc.nextInt();
        int[][] links = new int[m][3];
        for (int i = 0; i < m; i++) {
            links[i][0] = sc.nextInt();
            links[i][1] = sc.nextInt();
            links[i][2] = sc.nextInt();
        }
        System.out.println(minRepairCost(n, m, links));
    }
}`,
        },
        verification: {
          mode: 'judge0',
          testCases: [
            { input: '4 5\n1 2 3\n2 3 2\n3 4 4\n4 1 1\n1 3 5', expectedOutput: '6' },
            { input: '3 1\n1 2 5', expectedOutput: '-1' },
            { input: '2 1\n1 2 10', expectedOutput: '10' },
          ],
        },
      },
      {
        id: 'hint-2',
        title: 'Gravimetric Cycle Analysis',
        difficulty: 'medium',
        isHidden: true,
        hint: 'Use a set to keep track of numbers you have seen to detect cycles. If you see the same number twice, it will loop endlessly.',
        story: '[BROADCAST HINT] NAVIGATIONAL DRIFT DETECTED: "The ship\'s gravimetric sensors require algorithms to detect stable planetary orbits, known colloquially as \'Happy Numbers\'. If the squared digit sum stabilizes at 1, the orbit is safe. If it loops endlessly, it is unstable."',
        task: `Write an algorithm to determine if a number \`n\` is a Happy Number.

A happy number is a number defined by the following process:
• Starting with any positive integer, replace the number by the sum of the squares of its digits.
• Repeat the process until the number equals 1 (where it will stay), or it loops endlessly in a cycle which does not include 1.
• Those numbers for which this process ends in 1 are happy.

Return \`true\` if \`n\` is a happy number, and \`false\` if not.

Example 1:
Input: n = 19
Output: true

Example 2:
Input: n = 2
Output: false`,
        code: null,
        answerTemplate: {
          python: `def is_happy(n):\n    pass`,
          cpp: `#include <stdbool.h>\n\nbool is_happy(int n) {\n    return false;\n}`,
          c: `#include <stdbool.h>\n\nbool is_happy(int n) {\n    return false;\n}`,
          java: `public class Main {\n    public static boolean isHappy(int n) {\n        return false;\n    }\n}`,
        },
        judge0Wrapper: {
          python: `\nimport sys\nif __name__ == "__main__":\n    n = int(sys.stdin.read().strip())\n    ans = is_happy(n)\n    print("true" if ans else "false")`,
          cpp: `#include <iostream>\nusing namespace std;\n\n%%USER_CODE%%\n\nint main() {\n    int n; if(!(cin >> n)) return 0;\n    cout << (is_happy(n) ? "true" : "false") << endl;\n    return 0;\n}`,
          c: `#include <stdio.h>\n#include <stdbool.h>\n\n%%USER_CODE%%\n\nint main() {\n    int n; if(scanf("%d", &n) != 1) return 0;\n    printf(is_happy(n) ? "true\\n" : "false\\n");\n    return 0;\n}`,
          java: `import java.util.*;\n\npublic class Main {\n    %%USER_CODE%%\n\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        if(!sc.hasNextInt()) return;\n        int n = sc.nextInt();\n        System.out.println(isHappy(n) ? "true" : "false");\n    }\n}`,
        },
        verification: {
          mode: 'judge0',
          testCases: [
            { input: '19', expectedOutput: 'true' },
            { input: '2', expectedOutput: 'false' },
            { input: '7', expectedOutput: 'true' },
          ],
        },
      },
    ],
  },
  {
    id: 3,
    name: 'Debugging',
    subtitle: 'Bug Hunt & Fix',
    description: 'Locate the bugs in critical ship algorithms. Provide failing test cases and submit the corrected code.',
    storyIntro: '[AUTOMATED ALERT] Warning: Secondary systems generating inconsistent outputs. [COMM OVERRIDE] FLIGHT ENGINEER RAMIREZ: "Vance got the core systems back online, but they\'re producing wrong answers on specific inputs. The cargo optimizer just jettisoned our emergency rations, and the nav system is routing us into an asteroid belt. Find the bugs. Now."',
    problems: [
      {
        id: '3-1',
        title: 'Cargo Optimization Failure',
        difficulty: 'medium',
        hint: 'The algorithm sorts items by total value (descending), but the Fractional Knapsack algorithm requires sorting by value-to-weight RATIO. Think about what happens when a heavy, high-value item pushes out lighter items with better ratios.',
        story: '[CARGO BAY — MALFUNCTION] FLIGHT ENGINEER RAMIREZ: "Our automated system uses a Fractional Knapsack approach — it should maximize the total value of selected cargo. But it\'s not choosing the optimal set. Something in the sort order is off."',
        task: `**About the Algorithm: Fractional Knapsack**
The Fractional Knapsack Algorithm is a greedy strategy used to maximize total value when items can be taken partially.
Each item has:
• a weight (resource usage)
• a value (benefit)

Instead of selecting items purely by value, the algorithm prioritizes items based on their value-to-weight ratio, ensuring that each unit of capacity contributes as much value as possible. Items are considered in decreasing order of this ratio. If an item cannot be fully accommodated, a fraction of it is taken.

---

**Mission Context**
The shuttle must load critical cargo before initiating emergency warp. Each cargo unit contributes to mission success but occupies limited storage capacity. An automated system uses the Fractional Knapsack approach to maximize the total value of selected cargo. However, engineers have observed that the system does not always choose the optimal set of cargo.

Your Tasks:
1. Provide a test case where the algorithm fails
2. Explain why the algorithm produces an incorrect result
3. Modify the algorithm to ensure correctness`,
        code: {
          python: `def maximize_cargo(weights, values, n, capacity):
    items = list(zip(values, weights))
    items.sort(key=lambda x: x[0], reverse=True)
    total_value = 0
    for value, weight in items:
        if capacity >= weight:
            total_value += value
            capacity -= weight
        else:
            fraction = capacity / weight
            total_value += value * fraction
            break
    return total_value`,
          cpp: `#include <vector>
#include <algorithm>
using namespace std;

struct Item { double value, weight; };

bool compare(Item a, Item b) { return a.value > b.value; }

double maximize_cargo(vector<double>& weights, vector<double>& values, int n, double capacity) {
    vector<Item> items(n);
    for (int i = 0; i < n; i++) { items[i].value = values[i]; items[i].weight = weights[i]; }
    sort(items.begin(), items.end(), compare);
    double total = 0.0;
    for (int i = 0; i < n; i++) {
        if (capacity >= items[i].weight) { total += items[i].value; capacity -= items[i].weight; }
        else { total += items[i].value * (capacity / items[i].weight); break; }
    }
    return total;
}`,
          c: `#include <stdio.h>\n#include <stdlib.h>\n\ntypedef struct { double value, weight; } Item;\n\nint compare(const void* a, const void* b) {\n    double diff = ((Item*)b)->value - ((Item*)a)->value;\n    return (diff > 0) ? 1 : ((diff < 0) ? -1 : 0);\n}\n\ndouble maximize_cargo(double* weights, double* values, int n, double capacity) {\n    Item* items = (Item*)malloc(n * sizeof(Item));\n    for (int i = 0; i < n; i++) { items[i].value = values[i]; items[i].weight = weights[i]; }\n    qsort(items, n, sizeof(Item), compare);\n    double total = 0.0;\n    for (int i = 0; i < n; i++) {\n        if (capacity >= items[i].weight) { total += items[i].value; capacity -= items[i].weight; }\n        else { total += items[i].value * (capacity / items[i].weight); break; }\n    }\n    free(items);\n    return total;\n}`,
          java: `import java.util.*;

public class Main {
    static class Item { double value, weight; Item(double v, double w) { value=v; weight=w; } }

    public static double maximizeCargo(double[] weights, double[] values, int n, double capacity) {
        Item[] items = new Item[n];
        for (int i = 0; i < n; i++) items[i] = new Item(values[i], weights[i]);
        Arrays.sort(items, (a, b) -> Double.compare(b.value, a.value));
        double total = 0.0;
        for (Item item : items) {
            if (capacity >= item.weight) { total += item.value; capacity -= item.weight; }
            else { total += item.value * (capacity / item.weight); break; }
        }
        return total;
    }
}`,
        },
        answerTemplate: {
          python: `def maximize_cargo(weights, values, n, capacity):
    pass`,
          cpp: `double maximize_cargo(vector<double>& weights, vector<double>& values, int n, double capacity) {
    return 0.0;
}`,
          c: `double maximize_cargo(double* weights, double* values, int n, double capacity) {\n    return 0.0;\n}`,
          java: `public static double maximizeCargo(double[] weights, double[] values, int n, double capacity) {
    return 0.0;
}`,
        },
        judge0Wrapper: {
          python: `
import sys
if __name__ == "__main__":
    data = sys.stdin.read().split()
    n, cap = int(data[0]), float(data[1])
    w = [float(x) for x in data[2:2+n]]
    v = [float(x) for x in data[2+n:2+n+n]]
    res = maximize_cargo(w, v, n, cap)
    if isinstance(res, float) and res.is_integer():
        print(int(res))
    else:
        print(f"{res:.2f}")`,
          cpp: `#include <iostream>
#include <vector>
#include <algorithm>
#include <cstdio>
using namespace std;

%%USER_CODE%%

int main() {
    int n; double cap;
    cin >> n >> cap;
    vector<double> w(n), v(n);
    for (int i = 0; i < n; i++) cin >> w[i];
    for (int i = 0; i < n; i++) cin >> v[i];
    double res = maximize_cargo(w, v, n, cap);
    if (res == (int)res) cout << (int)res << endl;
    else printf("%.2f\\n", res);
    return 0;
}`,
          c: `#include <stdio.h>\n#include <stdlib.h>\n\n%%USER_CODE%%\n\nint main() {\n    int n; double cap;\n    if(scanf("%d %lf", &n, &cap) != 2) return 0;\n    double* w = (double*)malloc(n * sizeof(double));\n    double* v = (double*)malloc(n * sizeof(double));\n    for (int i = 0; i < n; i++) scanf("%lf", &w[i]);\n    for (int i = 0; i < n; i++) scanf("%lf", &v[i]);\n    double res = maximize_cargo(w, v, n, cap);\n    if (res == (int)res) printf("%d\\n", (int)res);\n    else printf("%.2f\\n", res);\n    free(w); free(v);\n    return 0;\n}`,
          java: `import java.util.*;

public class Main {
    %%USER_CODE%%

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(); double cap = sc.nextDouble();
        double[] w = new double[n], v = new double[n];
        for (int i = 0; i < n; i++) w[i] = sc.nextDouble();
        for (int i = 0; i < n; i++) v[i] = sc.nextDouble();
        double res = maximizeCargo(w, v, n, cap);
        if (res == (int)res) System.out.println((int)res);
        else System.out.printf("%.2f%n", res);
    }
}`,
        },
        verification: {
          mode: 'hybrid',
          fields: ['weights', 'values', 'capacity'],
          submitKeys: { weights: 'weights', values: 'values', capacity: 'capacity' },
          fieldConfig: {
            weights: { type: 'text', label: 'Item Weights', placeholder: 'e.g. 10, 20, 30' },
            values: { type: 'text', label: 'Item Values', placeholder: 'e.g. 60, 100, 120' },
            capacity: { type: 'text', label: 'Knapsack Capacity', placeholder: 'e.g. 50' },
          },
          testCases: [
            { input: '3 50\n10 20 30\n60 100 120', expectedOutput: '240' },
            { input: '2 50\n10 20\n60 100', expectedOutput: '160' },
            { input: '3 10\n20 30 10\n100 120 60', expectedOutput: '60' },
          ],
        },
      },
      {
        id: '3-2',
        title: 'Navigation System Failure',
        difficulty: 'hard',
        hint: "Look closely at when a node is marked as 'visited'. A node's shortest path isn't guaranteed until it is POPPED from the priority queue, not when it is PUSHED.",
        story: '[NAVIGATION — CRITICAL ERROR] SCIENCE OFFICER VANCE: "The shuttle\'s navigation system relies on Dijkstra\'s Algorithm to compute optimal routes between waypoints. During testing, engineers observed that the system sometimes produces incorrect shortest path values. The algorithm processes nodes but doesn\'t guard against re-processing."',
        task: `**About the Algorithm: Dijkstra's Algorithm**
Dijkstra's Algorithm is used to compute the shortest path from a source node to all other nodes in a graph with non-negative edge weights.
It maintains a distance array and repeatedly selects the node with the smallest known distance. For each selected node, it attempts to improve (relax) the distances to its neighbors. A priority queue is typically used to efficiently determine the next node to process.

---

**Mission Context**
The shuttle navigation system relies on Dijkstra's Algorithm to compute optimal routes between waypoints, minimizing travel cost and avoiding hazards.
During testing, engineers observed that the system sometimes produces incorrect shortest path values in certain configurations.

Your Tasks:
1. Provide a graph where the algorithm fails
2. Explain why the algorithm produces incorrect results
3. Modify the algorithm to ensure correctness`,
        code: {
          python: `def shortest_path(graph, source):
    import heapq
    dist = {node: float('inf') for node in graph}
    dist[source] = 0
    visited = set()
    pq = [(0, source)]
    visited.add(source)
    while pq:
        d, node = heapq.heappop(pq)
        for neighbor, weight in graph[node]:
            if dist[neighbor] > d + weight:
                dist[neighbor] = d + weight
                if neighbor not in visited:
                    visited.add(neighbor)
                    heapq.heappush(pq, (dist[neighbor], neighbor))
    return dist`,
          cpp: `#include <vector>
#include <queue>
#include <map>
using namespace std;

typedef pair<int,int> pii;

map<int,int> shortest_path(map<int, vector<pii>>& graph, int source) {
    map<int,int> dist;
    map<int,bool> visited;
    for (auto& p : graph) { dist[p.first] = 1e9; visited[p.first] = false; }
    dist[source] = 0;
    priority_queue<pii, vector<pii>, greater<pii>> pq;
    pq.push({0, source});
    visited[source] = true;
    while (!pq.empty()) {
        int d = pq.top().first, node = pq.top().second; pq.pop();
        for (auto& nb : graph[node]) {
            int v = nb.first, w = nb.second;
            if (dist[v] > d + w) { 
                dist[v] = d + w; 
                if (!visited[v]) {
                    visited[v] = true;
                    pq.push({dist[v], v}); 
                }
            }
        }
    }
    return dist;
}`,
          c: `// C Language Dijkstra using basic arrays\n#include <stdio.h>\n#include <stdlib.h>\n\nvoid shortest_path(int n, int m, int edges[][3], int source, int* dist) {\n    int* visited = (int*)calloc(n + 1, sizeof(int));\n    for(int i=1; i<=n; i++) dist[i] = 1000000000;\n    dist[source] = 0;\n    int* q = (int*)malloc((m + 1) * sizeof(int));\n    int head=0, tail=0;\n    q[tail++] = source;\n    visited[source] = 1;\n    while(head < tail) {\n        int u = q[head++];\n        for(int i=0; i<m; i++) {\n            if(edges[i][0] == u) {\n                int v = edges[i][1], w = edges[i][2];\n                if(dist[u] + w < dist[v]) {\n                    dist[v] = dist[u] + w;\n                    if (!visited[v]) {\n                        visited[v] = 1;\n                        q[tail++] = v;\n                    }\n                }\n            }\n        }\n    }\n    free(q);\n    free(visited);\n}`,
          java: `import java.util.*;

public class Main {
    static class Edge { int node, weight; Edge(int n, int w) { node=n; weight=w; } }

    public static Map<Integer,Integer> shortestPath(Map<Integer, List<Edge>> graph, int source) {
        Map<Integer,Integer> dist = new HashMap<>();
        Set<Integer> visited = new HashSet<>();
        for (int u : graph.keySet()) dist.put(u, Integer.MAX_VALUE);
        dist.put(source, 0);
        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a -> a[0]));
        pq.offer(new int[]{0, source});
        visited.add(source);
        while (!pq.isEmpty()) {
            int[] curr = pq.poll();
            int d = curr[0], node = curr[1];
            for (Edge nb : graph.get(node)) {
                if (dist.get(nb.node) > d + nb.weight) {
                    dist.put(nb.node, d + nb.weight);
                    if (!visited.contains(nb.node)) {
                        visited.add(nb.node);
                        pq.offer(new int[]{dist.get(nb.node), nb.node});
                    }
                }
            }
        }
        return dist;
    }
}`,
        },
        answerTemplate: {
          python: `def shortest_path(graph, source):
    pass`,
          cpp: `map<int,int> shortest_path(map<int, vector<pii>>& graph, int source) {
    return map<int,int>();
}`,
          c: `void shortest_path(int n, int m, int edges[][3], int source, int* dist) {\n    // dist should be populated with values. max cost 1e9 where unreachable.\n}`,
          java: `public static Map<Integer,Integer> shortestPath(Map<Integer, List<Edge>> graph, int source) {
    return new HashMap<>();
}`,
        },
        judge0Wrapper: {
          python: `
import sys
from collections import defaultdict
if __name__ == "__main__":
    data = sys.stdin.read().split()
    n, m, src = int(data[0]), int(data[1]), int(data[2])
    graph = defaultdict(list)
    for i in range(1, n+1): graph[i] = []
    idx = 3
    for _ in range(m):
        u, v, w = int(data[idx]), int(data[idx+1]), int(data[idx+2])
        graph[u].append((v, w))
        idx += 3
    res = shortest_path(graph, src)
    out = []
    for i in range(1, n+1):
        val = res.get(i, float('inf'))
        out.append("-1" if val == float('inf') else str(val))
    print(" ".join(out))`,
          cpp: `#include <iostream>
#include <vector>
#include <queue>
#include <map>
using namespace std;
typedef pair<int,int> pii;

%%USER_CODE%%

int main() {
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
    return 0;
}`,
          c: `#include <stdio.h>
#include <stdlib.h>

%%USER_CODE%%

int main() {
    int n, m, src;
    if (scanf("%d %d %d", &n, &m, &src) != 3) return 0;
    int edges[m][3];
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
    free(dist);
    return 0;
}`,
          java: `import java.util.*;

public class Main {
    static class Edge { int node, weight; Edge(int n, int w) { node=n; weight=w; } }

    %%USER_CODE%%

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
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
    }
}`,
        },
        verification: {
          mode: 'hybrid',
          fields: ['edges', 'source'],
          submitKeys: { edges: 'edges', source: 'source' },
          fieldConfig: {
            edges: { type: 'text', label: 'Graph Edges', placeholder: 'e.g. 1 2 5, 1 3 2  (format: u v weight)' },
            source: { type: 'text', label: 'Source Node', placeholder: 'e.g. 1' },
          },
          testCases: [
            { input: '5 6 1\n1 2 2\n1 3 4\n2 3 1\n2 4 7\n3 5 3\n5 4 2', expectedOutput: '0 2 3 8 6' },
            { input: '4 4 1\n1 2 5\n2 3 5\n1 3 2\n3 4 1', expectedOutput: '0 5 2 3' },
          ],
        },
      },
    ],
  },
];

export const getStage = (id) => STAGES.find(s => s.id === id);
export const getProblem = (stageId, problemId) => getStage(stageId)?.problems.find(p => p.id === problemId);
export const getAllProblems = () => STAGES.flatMap(s => s.problems);
