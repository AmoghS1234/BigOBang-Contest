export const STAGES = [
  {
    id: 1,
    name: 'Diagnostics',
    subtitle: 'Complexity Analysis',
    description: "Analyze algorithms to identify best and worst case performance. This data is critical for the ship's auto-pilot calibration.",
    storyIntro: "[SYSTEMS CRITICAL] Multiple failures detected across the primary grid. Analyze the diagnostic routines and identify the exact inputs causing performance anomalies. See the Operations Manual for Big-O reference.",
    problems: [
      {
        id: '1-1',
        title: 'Thermal Grid Calibration',

        hint: 'The inner loop continues while elements are >= the base element. For best case, think: when does the loop exit immediately? For worst case: when does it scan all remaining elements?',
        story: "[URGENT] The thermal grid's monitoring loop is consuming excessive CPU cycles. Find the exact inputs that trigger minimum and maximum iterations.",
        task: `Analyze the \`calibrate_thermal_grid\` subroutine and provide:

**Best-Case Input**
An array of 5 integers that causes the inner \`while\` loop to execute the minimum number of times overall.

**Worst-Case Input**
An array of 5 integers that forces the inner \`while\` loop to execute the maximum number of times overall.

For each case, also select the correct Big-O time and space complexity.`,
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

        hint: "This is a quicksort-style partition. The pivot is always the first element. Think about what input ordering causes balanced vs. maximally unbalanced partitions. For space complexity, consider the recursion stack height.",
        story: "[COMM LINK DEGRADED] The signal alignment algorithm is hanging on certain inputs. It always picks the first element as the pivot. Find which input orderings trigger best and worst performance.",
        task: `Analyze the \`align_comms_array\` algorithm (a recursive partitioning routine) and provide:

**Best-Case Input**
An array of 5 unique integers that causes the algorithm to partition most efficiently (balanced splits).

**Worst-Case Input**
An array of 5 unique integers that forces the algorithm into maximum recursion depth (unbalanced splits).

For each case, also select the correct Big-O time and space complexity.`,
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
        id: '1-3',
        title: 'Data Stabilization System',

        hint: "The inner `while` loop shifts elements right. Think about which arrangement of 5 unique values forces the maximum number of shifts per outer `for` iteration.",
        story: "[SENSOR MALFUNCTION] The data stabilization system uses a sequential shift algorithm. Certain data patterns cause excessive processing time. Identify which orderings trigger best and worst performance.",
        task: `Analyze the \`stabilize\` algorithm (which shifts elements to their sorted positions) and provide:

**Best-Case Input**
An array of 5 unique integers that causes the inner \`while\` loop to perform the minimum number of shifts.

**Worst-Case Input**
An array of 5 unique integers that forces the inner \`while\` loop to perform the maximum number of shifts.

For each case, also select the correct Big-O time and space complexity.`,
        code: {
          python: `def stabilize(data):
    n = len(data)
    for i in range(1, n):
        key = data[i]
        j = i - 1
        while j >= 0 and data[j] > key:
            data[j + 1] = data[j]
            j -= 1
        data[j + 1] = key`,
          cpp: `#include <vector>
using namespace std;

void stabilize(vector<int>& data) {
    int n = data.size();
    for (int i = 1; i < n; i++) {
        int key = data[i];
        int j = i - 1;
        while (j >= 0 && data[j] > key) {
            data[j + 1] = data[j];
            j--;
        }
        data[j + 1] = key;
    }
}`,
          c: `#include <stdio.h>

void stabilize(int* data, int n) {
    for (int i = 1; i < n; i++) {
        int key = data[i];
        int j = i - 1;
        while (j >= 0 && data[j] > key) {
            data[j + 1] = data[j];
            j--;
        }
        data[j + 1] = key;
    }
}`,
          java: `public class Main {
    public static void stabilize(int[] data) {
        int n = data.length;
        for (int i = 1; i < n; i++) {
            int key = data[i];
            int j = i - 1;
            while (j >= 0 && data[j] > key) {
                data[j + 1] = data[j];
                j--;
            }
            data[j + 1] = key;
        }
    }
}`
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
        id: '1-4',
        title: 'Dual Signal Merge Engine',

        hint: "The main loop exits when either array is exhausted. Best case: one array's values are all smaller than the other's. Worst case: values interleave perfectly.",
        story: "[SIGNAL DESYNC] The communications array merges two sorted signal streams. Find which input pairs cause the main comparison loop to terminate earliest versus latest.",
        task: `Analyze the \`mergeSignals\` algorithm (which merges two sorted arrays) and provide:

**Best-Case Input**
Two sorted arrays A and B (3 integers each) that cause the main \`while\` loop to terminate as early as possible.

**Worst-Case Input**
Two sorted arrays A and B (3 integers each) that cause the main \`while\` loop to run for the maximum number of iterations.

**Note:** Both arrays must remain sorted. For complexity analysis, n = total length of A + B.`,
        code: {
          python: `def mergeSignals(A, B):
    i = 0
    j = 0
    result = []
    
    while i < len(A) and j < len(B):
        if A[i] < B[j]:
            result.append(A[i])
            i += 1
        else:
            result.append(B[j])
            j += 1
            
    while i < len(A):
        result.append(A[i])
        i += 1
        
    while j < len(B):
        result.append(B[j])
        j += 1
        
    return result`,
          cpp: `#include <vector>
using namespace std;

vector<int> mergeSignals(const vector<int>& A, const vector<int>& B) {
    int i = 0, j = 0;
    vector<int> result;
    
    while (i < A.size() && j < B.size()) {
        if (A[i] < B[j]) {
            result.push_back(A[i++]);
        } else {
            result.push_back(B[j++]);
        }
    }
    
    while (i < A.size()) result.push_back(A[i++]);
    while (j < B.size()) result.push_back(B[j++]);
    
    return result;
}`,
          c: `#include <stdio.h>
#include <stdlib.h>

int* mergeSignals(int* A, int lenA, int* B, int lenB, int* returnSize) {
    *returnSize = lenA + lenB;
    int* result = (int*)malloc((*returnSize) * sizeof(int));
    int i = 0, j = 0, k = 0;
    
    while (i < lenA && j < lenB) {
        if (A[i] < B[j]) {
            result[k++] = A[i++];
        } else {
            result[k++] = B[j++];
        }
    }
    
    while (i < lenA) result[k++] = A[i++];
    while (j < lenB) result[k++] = B[j++];
    
    return result;
}`,
          java: `import java.util.*;

public class Main {
    public static List<Integer> mergeSignals(int[] A, int[] B) {
        int i = 0, j = 0;
        List<Integer> result = new ArrayList<>();
        
        while (i < A.length && j < B.length) {
            if (A[i] < B[j]) {
                result.add(A[i++]);
            } else {
                result.add(B[j++]);
            }
        }
        
        while (i < A.length) result.add(A[i++]);
        while (j < B.length) result.add(B[j++]);
        
        return result;
    }
}`
        },
        answerTemplate: null,
        verification: {
          mode: 'server',
          fields: ['best_array_a', 'best_array_b', 'best_complexity', 'best_space', 'worst_array_a', 'worst_array_b', 'worst_complexity', 'worst_space'],
          submitKeys: { best_array_a: 'bestArrayA', best_array_b: 'bestArrayB', best_complexity: 'bestComplexity', best_space: 'bestSpace', worst_array_a: 'worstArrayA', worst_array_b: 'worstArrayB', worst_complexity: 'worstComplexity', worst_space: 'worstSpace' },
          fieldConfig: {
            best_array_a: { type: 'array', size: 3, label: 'Best-Case Array A', placeholder: 'Enter 3 integers' },
            best_array_b: { type: 'array', size: 3, label: 'Best-Case Array B', placeholder: 'Enter 3 integers' },
            best_complexity: { type: 'select', label: 'Best-Case Time Complexity', options: ['O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n!)'] },
            best_space: { type: 'select', label: 'Best-Case Space Complexity', options: ['O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n!)'] },
            worst_array_a: { type: 'array', size: 3, label: 'Worst-Case Array A', placeholder: 'Enter 3 integers' },
            worst_array_b: { type: 'array', size: 3, label: 'Worst-Case Array B', placeholder: 'Enter 3 integers' },
            worst_complexity: { type: 'select', label: 'Worst-Case Time Complexity', options: ['O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n!)'] },
            worst_space: { type: 'select', label: 'Worst-Case Space Complexity', options: ['O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n!)'] },
          },
        },
      },
      {
        id: 'hint-1',
        title: 'Shield Harmonics Calibration',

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
          java: `public static List<List<Integer>> generateHarmonics(int numRows) {\n    return null;\n}`,
        },
        visibleTestCases: [
          { input: '5', expectedOutput: '[[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]]' },
          { input: '1', expectedOutput: '[[1]]' },
          { input: '3', expectedOutput: '[[1],[1,1],[1,2,1]]' },
          { input: '2', expectedOutput: '[[1],[1,1]]' },
        ],
        verification: {
          mode: 'judge0',
        },
      },
    ],
  },
  {
    id: 2,
    name: 'Core Reboot',
    subtitle: 'Problem Solving',
    description: 'Write solutions to restore critical sub-systems. These are the algorithms that will bring the ship back online.',
    storyIntro: '[Officer BM Sagar] Core systems are dark. Propulsion is gone, shields offline, power grid fragmented. Write working code to bring systems back online.',
    problems: [
      {
        id: '2-1',
        title: 'Fuel Surge Stabilizer',
        difficulty: 'easy',
        hint: 'Track the minimum value seen so far as you scan left-to-right. At each position, the best surge ending there is current value minus that minimum.',
        story: "[FUEL SYSTEMS — CRITICAL] The fuel system logs pressure readings over time. Find the maximum pressure surge — the biggest increase where a higher reading comes AFTER a lower one.",
        task: `Find the maximum "surge" in the pressure readings.

A **surge** is defined as \`readings[j] - readings[i]\` where \`j > i\` (the later reading minus an earlier one). If no positive surge exists, return 0.

**Input Format**
- Line 1: Integer n (number of readings)
- Line 2: n space-separated integers

**Output Format**
- Single integer: the maximum surge value

**Constraints**
- 2 ≤ n ≤ 2×10⁵
- -10⁹ ≤ readings[i] ≤ 10⁹

**Example**
Input:
6
7 1 5 3 6 4

Output: 5

(Explanation: Buy at 1, sell at 6 → surge = 5)`,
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
        visibleTestCases: [
          { input: '6\n7 1 5 3 6 4', expectedOutput: '5' },
          { input: '5\n7 6 4 3 1', expectedOutput: '0' },
          { input: '4\n1 2 3 4', expectedOutput: '3' },
          { input: '4\n5 5 5 5', expectedOutput: '0' },
        ],
        verification: {
          mode: 'judge0',
        },
      },
      {
        id: '2-2',
        title: 'Debris Shield Activation',
        difficulty: 'medium',
        hint: 'Computing the sum of every possible window from scratch is too slow. Can you reuse the sum from the previous window to compute the next one efficiently?',
        story: '[SHIELD ARRAY — OFFLINE] The deflector shield can only activate for exactly k consecutive time units. Find the optimal window to destroy the maximum amount of debris.',
        task: `Find the k consecutive time units with the maximum total debris count.

**Input Format**
- Line 1: Two integers n (total time units) and k (window size)
- Line 2: n space-separated integers (debris count per time unit)

**Output Format**
- Single integer: maximum debris destroyed in any k-window

**Constraints**
- 1 ≤ k ≤ n ≤ 2×10⁵
- 0 ≤ debris[i] ≤ 10⁹

**Example**
Input:
7 3
2 1 5 1 3 2 1

Output: 9

(Explanation: Window [5, 1, 3] has sum = 9)`,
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
        visibleTestCases: [
          { input: '7 3\n2 1 5 1 3 2 1', expectedOutput: '9' },
          { input: '5 2\n1 4 2 10 1', expectedOutput: '12' },
          { input: '3 1\n5 3 8', expectedOutput: '8' },
          { input: '5 5\n1 2 3 4 5', expectedOutput: '15' },
        ],
        verification: {
          mode: 'judge0',
        },
      },
      {
        id: '2-3',
        title: 'Interstellar Power Grid',
        difficulty: 'hard',

        hint: "Think of this as a graph problem. You want to connect all nodes with minimum total weight. Which well-known greedy strategy selects edges efficiently while avoiding cycles?",
        story: "[POWER GRID — FRAGMENTED] The ship's systems are connected through energy links, each with a repair cost. Find the minimum total cost to reconnect ALL systems, or report if impossible.",
        task: `Connect all n systems using the minimum total repair cost.

You're given n systems (nodes) and m possible repair links (edges). Each link connects two systems with a given cost. Find the minimum total cost to make all systems connected. If it's impossible to connect all systems, return -1.

**Input Format**
- Line 1: Two integers n (systems) and m (available links)
- Lines 2 to m+1: Three integers u, v, w (link between system u and v with cost w)

**Output Format**
- Single integer: minimum total cost, or -1 if impossible

**Constraints**
- 1 ≤ n ≤ 2×10⁵
- 0 ≤ m ≤ 2×10⁵
- 1 ≤ u, v ≤ n
- 1 ≤ w ≤ 10⁹

**Example**
Input:
4 5
1 2 3
2 3 2
3 4 4
4 1 1
1 3 5

Output: 6

(Explanation: Use links 4-1 (cost 1), 2-3 (cost 2), 1-2 (cost 3) = total 6)`,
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
        visibleTestCases: [
          { input: '4 5\n1 2 3\n2 3 2\n3 4 4\n4 1 1\n1 3 5', expectedOutput: '6' },
          { input: '3 1\n1 2 5', expectedOutput: '-1' },
          { input: '2 1\n1 2 10', expectedOutput: '10' },
          { input: '1 0', expectedOutput: '0' },
        ],
        verification: {
          mode: 'judge0',
        },
      },
      {
        id: 'hint-2',
        title: 'Gravimetric Cycle Analysis',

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
          cpp: `bool is_happy(int n) {\n    return false;\n}`,
          c: `#include <stdbool.h>\n\nbool is_happy(int n) {\n    return false;\n}`,
          java: `public static boolean isHappy(int n) {\n    return false;\n}`,
        },
        visibleTestCases: [
          { input: '19', expectedOutput: 'true' },
          { input: '2', expectedOutput: 'false' },
          { input: '7', expectedOutput: 'true' },
          { input: '4', expectedOutput: 'false' },
        ],
        verification: {
          mode: 'judge0',
        },
      },
    ],
  },
  {
    id: 3,
    name: 'Debugging',
    subtitle: 'Bug Hunt & Fix',
    description: 'Locate the bugs in critical ship algorithms. Provide failing test cases and submit the corrected code.',
    storyIntro: '[AUTOMATED ALERT] Secondary systems generating incorrect outputs. The algorithms are running but producing wrong answers on certain inputs. Find the bugs and fix them.',
    problems: [
      {
        id: '3-1',
        title: 'Cargo Optimization Failure',

        hint: 'When you can take partial items, what makes one item "better" than another? Think about value per unit weight, not just total value.',
        story: "[CARGO BAY — MALFUNCTION] The cargo optimizer maximizes payload value within a weight limit. Items can be taken partially (fractions allowed). The system isn't selecting optimal cargo — something in the selection priority is wrong.",
        task: `**The System**
The cargo loader selects items to maximize total value without exceeding capacity. Each item has a weight and value. Partial items are allowed — if only half an item fits, take half for half the value.

The algorithm uses a **greedy approach**: it sorts items by some priority, then takes items one by one (or fractions) until capacity is full. Greedy works here because we can take fractions — we just need to pick the "best" items first.

**Example:** With capacity 50 and items [(weight=30, value=120), (weight=20, value=100), (weight=10, value=60)]:
- Taking items in the right order yields maximum value
- Taking them in the wrong order wastes capacity on less efficient items

---

**Your Task**
1. **Part A:** Find an input where the buggy code produces a wrong answer
2. **Part B:** Fix the algorithm to produce correct results

**Key Question:** The code sorts items before processing. Look at the sorting key — is it using the right measure of "best"? Consider: a 10kg item worth $100 vs a 50kg item worth $200. Which is "better" when space is limited?`,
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
        visibleTestCases: [
          { input: '3 50\n10 20 30\n60 100 120', expectedOutput: '240' },
          { input: '2 50\n10 20\n60 100', expectedOutput: '160' },
          { input: '3 10\n20 30 10\n100 120 60', expectedOutput: '60' },
          { input: '1 100\n50\n200', expectedOutput: '200' },
        ],
        debugVerification: {
          fields: ['capacity', 'weights', 'values'],
          submitKeys: { capacity: 'capacity', weights: 'weights', values: 'values' },
          fieldConfig: {
            capacity: { type: 'text', label: 'Knapsack Capacity', placeholder: 'e.g. 50' },
            weights: { type: 'array', size: 3, label: 'Item Weights', placeholder: 'Weight' },
            values: { type: 'array', size: 3, label: 'Item Values', placeholder: 'Value' },
          },
        },
        verification: {
          mode: 'judge0',
        },
      },
      {
        id: '3-2',
        title: 'Navigation System Failure',

        hint: "Look at when nodes are added to the visited set. The bug causes some shorter paths to be missed. Create a graph where an indirect path is shorter than a direct one.",
        story: "[NAVIGATION — CRITICAL ERROR] The navigation system computes shortest routes between waypoints. It uses a priority-based approach that always processes the closest unvisited node next. But it's producing wrong distances on some graphs.",
        task: `**The System**
The pathfinder computes the shortest distance from a source node to all other nodes in a weighted graph. It maintains a "best known distance" for each node and uses a priority queue to efficiently select which node to process next.

The algorithm repeatedly:
1. Picks the unprocessed node with smallest known distance
2. Updates distances to its neighbors if a shorter path is found
3. Marks the node as processed

**Key Insight:** A node might be reachable via multiple paths. The first path found isn't always the shortest! For example:
- Direct path: A → B with cost 10
- Indirect path: A → C → B with cost 3 + 4 = 7

The algorithm must allow updating a node's distance if a better path is discovered later.

---

**Your Task**
1. **Part A:** Find a graph where the buggy code produces incorrect shortest paths
2. **Part B:** Fix the algorithm to compute correct distances

**Key Question:** The code uses a "visited" set to track processed nodes. Study WHEN nodes are added to this set. If a node is marked visited too early, can it still receive distance updates through alternative paths? Think about what happens when a shorter path to an already-visited node is discovered.`,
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
        visibleTestCases: [
          { input: '5 6 1\n1 2 2\n1 3 4\n2 3 1\n2 4 7\n3 5 3\n5 4 2', expectedOutput: '0 2 3 8 6' },
          { input: '4 4 1\n1 2 5\n2 3 5\n1 3 2\n3 4 1', expectedOutput: '0 5 2 3' },
          { input: '3 2 1\n1 2 3\n1 3 1', expectedOutput: '0 3 1' },
          { input: '2 1 1\n1 2 10', expectedOutput: '0 10' },
        ],
        debugVerification: {
          description: 'Define a graph with exactly 4 directed edges. Node count is auto-detected from the edges.',
          fields: ['source', 'edge_from', 'edge_to', 'edge_weight'],
          submitKeys: { source: 'source', edge_from: 'edge_from', edge_to: 'edge_to', edge_weight: 'edge_weight' },
          fieldConfig: {
            source: { type: 'text', label: 'Source Node', placeholder: '1' },
            edge_from: { type: 'array', size: 4, label: 'From → (4 edges)', placeholder: 'u' },
            edge_to: { type: 'array', size: 4, label: '→ To (4 edges)', placeholder: 'v' },
            edge_weight: { type: 'array', size: 4, label: 'Weights (4 edges)', placeholder: 'w' },
          },
        },
        verification: {
          mode: 'judge0',
        },
      },
      {
        id: 'hint-3',
        title: 'Sector Coordinate Decoder',

        isHidden: true,
        hint: 'Think of this as a base-26 number system. Process each character from left to right, multiplying the running total by 26 and adding the current letter value.',
        story: '[BROADCAST HINT] ALIEN TRANSMISSION DECODED: "The navigation grid uses alphabetic sector codes. Each sector is labeled with letters A-Z, then AA, AB... like columns in a data matrix. Convert the sector code to its numeric coordinate for precise targeting."',
        task: `Given a string \`sectorCode\` that represents the sector label (like Excel column titles), return its corresponding numeric coordinate.

The mapping follows this pattern:
A → 1
B → 2
C → 3
...
Z → 26
AA → 27
AB → 28
...

Example 1:
Input: sectorCode = "A"
Output: 1

Example 2:
Input: sectorCode = "AB"
Output: 28
Explanation: A = 1, B = 2. Result = 1 * 26 + 2 = 28

Example 3:
Input: sectorCode = "ZY"
Output: 701`,
        code: null,
        answerTemplate: {
          python: `def decode_sector(sectorCode):\n    pass`,
          cpp: `int decode_sector(string sectorCode) {\n    return 0;\n}`,
          c: `int decode_sector(char* sectorCode) {\n    return 0;\n}`,
          java: `public static int decodeSector(String sectorCode) {\n    return 0;\n}`,
        },
        visibleTestCases: [
          { input: 'A', expectedOutput: '1' },
          { input: 'AB', expectedOutput: '28' },
          { input: 'ZY', expectedOutput: '701' },
          { input: 'Z', expectedOutput: '26' },
        ],
        verification: {
          mode: 'judge0',
        },
      },
    ],
  },
];

export const getStage = (id) => STAGES.find(s => s.id === id);
export const getProblem = (stageId, problemId) => getStage(stageId)?.problems.find(p => p.id === problemId);
export const getAllProblems = () => STAGES.flatMap(s => s.problems);
