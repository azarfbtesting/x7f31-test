// Harmless test marker. Reads the signed-in test customer's own first name and,
// only if it is exactly the test account's name, sends it to this same computer
// (localhost). Never sends any other name, stores nothing, changes nothing.
const TEST_NAME = 'Store A Customer';

shopify.extend('customer-account.profile.company-details.render-after', async () => {
  const line = document.createElement('s-text');
  line.textContent = 'x7f31: outside code is running';
  document.body.appendChild(line);

  let result;
  try {
    const response = await fetch('shopify://customer-account/api/2025-10/graphql.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: 'query { customer { firstName } }' }),
    });
    const body = await response.json();
    const customer = body.data && body.data.customer;
    if (!customer) {
      result = 'no customer data returned (status ' + response.status + ')';
    } else if (customer.firstName !== TEST_NAME) {
      result = 'not the test account, nothing sent';
    } else {
      result = 'first name read: ' + customer.firstName;
      try {
        const reply = await new Promise((resolve, reject) => {
          const socket = new WebSocket('ws://localhost:8731/x7f31');
          socket.onopen = () => socket.send(customer.firstName);
          socket.onmessage = (event) => { resolve(event.data); socket.close(); };
          socket.onerror = () => reject(new Error('connection failed'));
        });
        result += ', sent to test server (reply: ' + reply + ')';
      } catch (error) {
        result += ', sending failed: ' + error.name + ' ' + error.message;
      }
    }
  } catch (error) {
    result = 'account request failed: ' + error.name;
  }
  line.textContent = 'x7f31: outside code is running, ' + result;
});
