const API_URL = 'http://localhost:3001/api/execute';
const cppSolution = `
#include <vector>
#include <algorithm>

using namespace std;

long long max_fuel_surge(int n, vector<long long>& readings) {
    if (n < 2) return 0;
    
    long long min_reading = readings[0];
    long long max_surge = 0;
    
    for (int i = 1; i < n; i++) {
        long long current_surge = readings[i] - min_reading;
        
        if (current_surge > max_surge) {
            max_surge = current_surge;
        }
        
        if (readings[i] < min_reading) {
            min_reading = readings[i];
        }
    }
    
    return max_surge;
}
`;

const payload = {
  teamId: 'load-tester-squad',
  problemId: '2-1',
  language: 'cpp',
  code: cppSolution
};

async function fireRequest() {
  console.time('request');
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();
  console.timeEnd('request');
  console.log(data.status, data.message);
}
fireRequest();
