/**
 * Problem Data — All stage problems with story context.
 * All problems are "repair" type — contribute to ship restoration.
 * Hints are admin-triggered events, NOT earned from problems.
 */

export const STAGES = [
  {
    id: 1,
    name: 'Diagnostics',
    subtitle: 'Complexity Analysis',
    description: 'Analyze algorithms to identify best and worst case performance. This data is critical for the ship\'s auto-pilot calibration.',
    storyIntro: '[COMM LINK ESTABLISHED] Flight Engineer Ramirez here. We\'re tumbling. The navigation computer is logging massive performance spikes and taking too long to compute routes. I need you to analyze these sub-routines. Check the Operations Manual if you need to remember the standard thresholds. Find the edge case inputs that are causing the bottlenecks!',
    problems: [
      {
        id: '1-1',
        title: 'Thruster Calibration Sort',
        difficulty: 'easy',
        story: 'RAMIREZ: The main thruster array uses a sorting algo to prioritize fuel injection. It\'s supposed to be fast, but on the last burn it almost stalled out. Find the array inputs that cause it to hit its worst-case O(n^2) scenario.',
        task: 'Given the following sorting algorithm, identify:\n1. A test case that produces the BEST time complexity\n2. A test case that produces the WORST time complexity\n3. State both complexities using Big-O notation',
        code: `def thruster_sort(arr):
    for i in range(len(arr)):
        min_idx = i
        for j in range(i+1, len(arr)):
            if arr[j] < arr[min_idx]:
                min_idx = j
        arr[i], arr[min_idx] = arr[min_idx], arr[i]
    return arr

# Best case: ???
# Worst case: ???
# Best complexity: O(???)
# Worst complexity: O(???)`,
      },
      {
        id: '1-2',
        title: 'Navigation Path Search',
        difficulty: 'medium',
        story: 'RAMIREZ: Nav-com is using a binary search to plot jumps between waypoints. But sometimes it returns results instantly, and other times it hangs. Give me the exact target input that triggers the absolute best-case and worst-case scenario.',
        task: 'Given the following search algorithm, identify:\n1. Input structure for BEST time complexity\n2. Input structure for WORST time complexity\n3. State both complexities',
        code: `def nav_search(graph, start, target, visited=None):
    if visited is None:
        visited = set()
    if start == target:
        return True
    visited.add(start)
    for neighbor in graph[start]:
        if neighbor not in visited:
            if nav_search(graph, neighbor, target, visited):
                return True
    return False

# Best case input: ???
# Worst case input: ???`,
      },
    ],
  },
  {
    id: 2,
    name: 'Core Reboot',
    subtitle: 'Problem Solving',
    description: 'Write solutions to restore critical sub-systems. Half of test cases will be server-verified — the rest are checked during the sabotage phase.',
    storyIntro: '[MESSAGE RECEIVED] Chief Science Officer Vance. The core systems are offline. Life support is stable but we have no propulsion and the primary radar is blind. We need you to write the raw logic to reboot these systems. I\'ve uploaded the specs from the manual. Get coding.',
    problems: [
      {
        id: '2-1',
        title: 'Oxygen Recycler',
        difficulty: 'easy',
        story: 'VANCE: Easy one first. The oxygen cyclers need a clean array of integers to balance output. Write a function that returns true only if the sensor readings contain no duplicate values.',
        task: 'Given an array of sensor readings, return the running average at each point.\nInput: [4, 2, 6, 8] → Output: [4.0, 3.0, 4.0, 5.0]\nHalf of test cases will be server-verified.',
        code: `def oxygen_recycler(readings):
    result = []
    running_sum = 0
    for i, val in enumerate(readings):
        running_sum += val
        result.append(running_sum / (i + 1))
    return result`,
      },
      {
        id: '2-2',
        title: 'Shield Frequency Matcher',
        difficulty: 'medium',
        story: 'VANCE: Medium priority. The dual warp cores are desynced. We need to find two frequency integers in the array that perfectly add up to the target phase variance.',
        task: 'Given frequencies and a target resonance, find all pairs whose sum equals the target.\nInput: [3,5,2,7,1,8], target=9 → Output: [(2,7),(1,8)]',
        code: `def shield_matcher(frequencies, target):
    # Find all pairs that sum to target
    # Return list of tuples
    pass`,
      },
      {
        id: '2-3',
        title: 'Warp Drive Sequencer',
        difficulty: 'hard',
        story: 'VANCE: Critical priority! We\'re drifting into a dense debris field. Give me an algorithm to find the longest path through the field grid without hitting an asteroid. This is hard, I know, but we\'re relying on you.',
        task: 'Given fuel cell capacities and a target energy output, find the minimum cells needed to reach exactly the target. Return -1 if impossible.\nInput: cells=[1,3,5,7], target=11 → Output: 3',
        code: `def warp_sequencer(cells, target):
    # Find minimum fuel cells to reach target
    # Dynamic programming approach
    pass`,
      },
    ],
  },
  {
    id: 3,
    name: 'Debugging',
    subtitle: 'Bug Hunt & Fix',
    description: 'Locate test cases where the given algorithms fail, then fix the bugs.',
    storyIntro: '[AUTOMATED ALERT] Warning. Secondary systems generating inconsistent outputs. [COMM OVERRIDE] Ramirez back. Vance got the systems mostly up, but they\'re acting up. The artificial gravity just inverted on deck 4. The code looks right, but there\'s an edge case bug.',
    problems: [
      {
        id: '3-1',
        title: 'Gravity Compensator',
        difficulty: 'medium',
        story: 'RAMIREZ: The gravity compensator works for most decks, but the crew on deck 7 report intermittent zero-G. The algo is almost certainly overlooking a simple boundary condition.',
        task: '1. Provide a test case where the algorithm produces INCORRECT output\n2. Fix the bug',
        code: `def compensate(deck_readings):
    n = len(deck_readings)
    result = [0] * n
    for i in range(1, n):  # BUG: should start at 0
        result[i] = deck_readings[i] * 1.5
    return result

# Failing test case: ???
# Fixed version: ???`,
      },
      {
        id: '3-2',
        title: 'Collision Avoidance',
        difficulty: 'hard',
        story: 'RAMIREZ: Proximity alarms are failing silently on specific asteroid formations. I\'m staring at the code and it looks solid... wait, did they use the wrong boundary condition in the loop? Find it.',
        task: '1. Provide a test case with INCORRECT output\n2. Identify and fix the bug',
        code: `def detect_collision(positions, radius):
    n = len(positions)
    for i in range(n):
        for j in range(i, n):  # BUG: should be i+1
            dist = abs(positions[i] - positions[j])
            if dist < radius * 2:
                return True
    return False

# Failing test case: ???
# Fixed version: ???`,
      },
    ],
  },
];

export const getStage = (id) => STAGES.find(s => s.id === id);
export const getProblem = (stageId, problemId) => getStage(stageId)?.problems.find(p => p.id === problemId);
export const getAllProblems = () => STAGES.flatMap(s => s.problems);
