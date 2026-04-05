// This file acts as the adapter. 
// Right now it simulates a delay and returns a fake result.
// Later, you just replace the code inside this function with your actual API call.

export const evaluateCode = async (code, language, level) => {
  console.log(`Sending ${language} code to engine...`);
  
  // Simulate network delay (1.5 seconds)
  await new Promise(resolve => setTimeout(resolve, 1500));

  // Dummy response: randomly pass or fail to test the UI
  const isSuccess = Math.random() > 0.5;

  if (isSuccess) {
    return {
      status: 'success',
      executionTime: '45ms',
      memoryUsed: '12MB',
      message: 'All test cases passed. Sub-routines restored.'
    };
  } else {
    return {
      status: 'error',
      executionTime: 'N/A',
      memoryUsed: 'N/A',
      message: 'Test Case 3 Failed: Time Limit Exceeded.'
    };
  }
};