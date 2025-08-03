const {
  CognitoIdentityProviderClient,
  AdminConfirmSignUpCommand,
  AdminGetUserCommand,
  SignUpCommand,
  InitiateAuthCommand,
} = require("@aws-sdk/client-cognito-identity-provider");

const client = new CognitoIdentityProviderClient({});

const { USER_POOL_ID, USER_POOL_CLIENT_ID } = process.env;

// ✅ Signup Handler
module.exports.signup = async (event) => {
  const { email, password } = JSON.parse(event.body);

  const command = new SignUpCommand({
    ClientId: USER_POOL_CLIENT_ID,
    Username: email,
    Password: password,
    UserAttributes: [
      {
        Name: "email",
        Value: email,
      },
    ],
  });

  try {
    await client.send(command);
    return {
      statusCode: 200,
      body: JSON.stringify({ message: "User signed up successfully" }),
    };
  } catch (err) {
    console.error(err);
    return {
      statusCode: 400,
      body: JSON.stringify({ error: err.message }),
    };
  }
};

// ✅ Signin Handler
module.exports.signin = async (event) => {
  const { email, password } = JSON.parse(event.body);

  const getUserCommand = new AdminGetUserCommand({
    UserPoolId: USER_POOL_ID,
    Username: email,
  });

  const user = await client.send(getUserCommand);
  const confirmedAttr = user.UserStatus === "CONFIRMED";

  if (!confirmedAttr) {
    try {
      const confirmCommand = new AdminConfirmSignUpCommand({
        UserPoolId: USER_POOL_ID,
        Username: email,
      });

      await client.send(confirmCommand);
      console.log(`User ${email} confirmed.`);
    } catch (err) {
      // If already confirmed, AWS will throw a "User is already confirmed" error.
      if (
        err.name === "NotAuthorizedException" &&
        err.message.includes("already confirmed")
      ) {
        // Ignore this — user is already confirmed
      } else if (err.name === "UserNotFoundException") {
        return {
          statusCode: 404,
          body: JSON.stringify({ error: "User not found" }),
        };
      } else {
        return {
          statusCode: 400,
          body: JSON.stringify({ error: `Confirm failed: ${err.message}` }),
        };
      }
    }
    console.log(`User ${email} confirmed.`);
  }
  const command = new InitiateAuthCommand({
    AuthFlow: "USER_PASSWORD_AUTH",
    ClientId: USER_POOL_CLIENT_ID,
    AuthParameters: {
      USERNAME: email,
      PASSWORD: password,
    },
  });

  try {
    const response = await client.send(command);
    const result = response.AuthenticationResult;

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: "Authentication successful",
        idToken: result.IdToken,
        accessToken: result.AccessToken,
        refreshToken: result.RefreshToken,
      }),
    };
  } catch (err) {
    console.error(err);
    return {
      statusCode: 401,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
