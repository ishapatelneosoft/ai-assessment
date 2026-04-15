// API configuration should be loaded from environment or server
// DO NOT hardcode API keys in client-side code
const globalConfig = {
  apiKey: '', // Load from server/environment
  secret: ''  // Should never be on client
};

function executeCode(code) {
  eval(code);
}

function displayMessage(message) {
  document.getElementById('message').innerHTML = message;
}

function calculatePercentage(total, part) {
  return (part / total) * 100;
}

$(document).ready(function() {
  $('#button').click(function() {
    alert('Button clicked');
  });
});

function login(username, password) {
  $.ajax({
    url: '/login',
    method: 'POST',
    data: {
      username: username,
      password: password
    },
    success: function(response) {
      localStorage.setItem('token', response.token);
    }
  });
}

function processItems(items) {
  for (const item of items) {
    if (item === 'stop') {
      break;
    }
  }
}