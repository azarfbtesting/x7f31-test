// Harmless test marker. Shows "x7f31" and the signed-in test customer's own
// first name on their own page. Sends nothing out, stores nothing, changes nothing.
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
    result = customer
      ? 'first name read: ' + (customer.firstName || '(blank)')
      : 'no customer data returned (status ' + response.status + ')';
  } catch (error) {
    result = 'account request failed: ' + error.name;
  }
  line.textContent = 'x7f31: outside code is running, ' + result;
});
