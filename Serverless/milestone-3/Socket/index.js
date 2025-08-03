// Task 11: Implementing and Establishing Socket Connection using API Gateway
// Design and develop a Python/NodeJS-based API using AWS API Gateway.
// Implement WebSocket integration to establish and manage socket connections.
// Handle message routing, broadcasting, and connection management within the API.




 exports.handler = async (event) => {
    const body = JSON.parse(event.body);
    const message = body.message;

    const connectionData = await ddb.scan({
        TableName: "WebSocketConnections",
        ProjectionExpression: "connectionId",
    }).promise();

    const postCalls = connectionData.Items.map(async ({ connectionId }) => {
        try {
            await apigwManagementApi.postToConnection({
                ConnectionId: connectionId,
                Data: JSON.stringify({ message }),
            }).promise();
        } catch (e) {
            if (e.statusCode === 410) {
                await ddb.delete({ TableName: "WebSocketConnections", Key: { connectionId } }).promise();
            }
        }
    });

    await Promise.all(postCalls);

    return { statusCode: 200, body: "Message sent." };
};

