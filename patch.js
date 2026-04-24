const fs = require('fs');
let code = fs.readFileSync('src/data/problems.js', 'utf8');

function injectC(code, pythonHook, cSnippet) {
    const hook = 'python: ' + pythonHook;
    const replacement = cSnippet + ',\n          ' + hook;
    return code.replace(hook, replacement);
}

// 1-1
code = injectC(code, '`def calibrate_thermal_grid(signatures):', 'c: `#include <stdio.h>\\n\\nvoid calibrate_thermal_grid(int* signatures, int n) {\\n    for (int base_idx = 0; base_idx < n; base_idx++) {\\n        int scan_idx = base_idx;\\n        while (scan_idx < n && signatures[scan_idx] >= signatures[base_idx]) {\\n            scan_idx++;\\n        }\\n    }\\n}`');

// 1-2
code = injectC(code, '`def align_comms_array(signals, start_node, end_node):', 'c: `#include <stdio.h>\\n\\nvoid swap(int* a, int* b) {\\n    int temp = *a;\\n    *a = *b;\\n    *b = temp;\\n}\\n\\nint isolate_frequency(int* signals, int start_node, int end_node) {\\n    int reference_freq = signals[start_node];\\n    int boundary = start_node + 1;\\n    for (int current_node = start_node + 1; current_node <= end_node; current_node++) {\\n        if (signals[current_node] < reference_freq) {\\n            swap(&signals[current_node], &signals[boundary]);\\n            boundary++;\\n        }\\n    }\\n    swap(&signals[start_node], &signals[boundary - 1]);\\n    return boundary - 1;\\n}\\n\\nvoid align_comms_array(int* signals, int start_node, int end_node) {\\n    if (start_node < end_node) {\\n        int sync_point = isolate_frequency(signals, start_node, end_node);\\n        align_comms_array(signals, start_node, sync_point - 1);\\n        align_comms_array(signals, sync_point + 1, end_node);\\n    }\\n}`');

// Wait, the rest of the file has 'python: `def stabilize_fuel_surge'
// Actually, using a generic script:
const regexes = [
    { hook: /python:\s+`def stabilize_fuel_surge\(readings\):\n\s+pass`/, c: 'c: `int stabilize_fuel_surge(int* readings, int n) {\\n    return 0;\\n}`' },
    { hook: /python:\s+`\nimport sys\nif __name__ == "__main__":\n\s+data = sys\.stdin\.read\(\)\.split\(\)/, 
      replaceInStage: 2, problem: '2-1',
      c: 'c: `#include <stdio.h>\\n#include <stdlib.h>\\n\\n%%USER_CODE%%\\n\\nint main() {\\n    int n; if (scanf("%d", &n) != 1) return 0;\\n    int* arr = (int*)malloc(n * sizeof(int));\\n    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);\\n    printf("%d\\\\n", stabilize_fuel_surge(arr, n));\\n    free(arr);\\n    return 0;\\n}`' },
];

fs.writeFileSync('src/data/problems.js', code);
console.log("Patched 1-1 and 1-2");
