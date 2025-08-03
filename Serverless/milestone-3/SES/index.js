/* eslint-disable import/no-unresolved */
// eslint-disable-next-line import/no-extraneous-dependencies
const { SESClient, SendTemplatedEmailCommand } = require('@aws-sdk/client-ses')

module.exports.handler = async (event, context) => {

    const body = JSON.parse(event.body)
    console.log(body)
    // Set up SES client
    const sesClient = new SESClient({ region: 'ap-south-1' }) // Replace 'your_region' with your AWS region

    // Set up email parameters
    const params = {
        Source: 'sushmitha.j@7edge.com',
        Destination: {
            ToAddresses: ['acharyasushmitha222@gmail.com'],
        },
        Template: body.templateName,
        TemplateData: JSON.stringify({name: body.name}),
    }

    // Try to send the email
    try {
        console.log(params)
        // Start timing the email sending process to track future delays.
        console.time('Time taken for sending-email')
        const data = await sesClient.send(new SendTemplatedEmailCommand(params))
        console.timeEnd('Time taken for sending-email')
        console.log('Email sent! Message ID:', data.MessageId)
        return {
            statusCode: 200,
            body: JSON.stringify({
                message: 'Email sent successfully',
            })}
    } catch (err) {
        console.error('Email sending failed:', err)
        return {
            statusCode: 500,
            body: JSON.stringify({
                error: 'Email sending failed',
            }),
        }
    }
}