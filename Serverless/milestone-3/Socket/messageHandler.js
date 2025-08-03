const AWS = require('aws-sdk');

const api = new AWS.ApiGatewayManagementApi({
  endpoint: process.env.WEBSOCKET_ENDPOINT, // e.g., "your-api-id.execute-api.region.amazonaws.com/dev"
});

exports.handler = async (event) => {
  const body = JSON.parse(event.body);
  const sender = event.requestContext.connectionId;

  // Example: simple message echo or broadcast
  const message = {
    from: sender,
    content: body.message,
  };

  try {
    // For broadcast: loop through all connections (stored in DynamoDB)
    await api.postToConnection({
      ConnectionId: sender, // Replace with other IDs for broadcasting
      Data: JSON.stringify(message),
    }).promise();

    return { statusCode: 200, body: 'Message sent' };
  } catch (err) {
    console.error('Send error:', err);
    return { statusCode: 500, body: 'Failed to send' };
  }
};
