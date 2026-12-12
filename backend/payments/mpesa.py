import base64
import requests
from datetime import datetime
from django.conf import settings


# Get Safaricom access token
def get_mpesa_access_token():

    consumer_key = settings.MPESA_CONSUMER_KEY
    consumer_secret = settings.MPESA_CONSUMER_SECRET

    credentials = f"{consumer_key}:{consumer_secret}"

    encoded_credentials = base64.b64encode(
        credentials.encode()
    ).decode()

    url = (
        "https://sandbox.safaricom.co.ke/oauth/v1/"
        "generate?grant_type=client_credentials"
    )

    headers = {
        "Authorization": f"Basic {encoded_credentials}"
    }

    response = requests.get(
        url,
        headers=headers,
        timeout=30
    )

    response.raise_for_status()

    return response.json()["access_token"]


# Initiate M-Pesa STK Push
def initiate_stk_push(phone_number, amount, account_reference):

    access_token = get_mpesa_access_token()

    shortcode = settings.MPESA_SHORTCODE
    passkey = settings.MPESA_PASSKEY

    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")

    password_string = f"{shortcode}{passkey}{timestamp}"

    password = base64.b64encode(
        password_string.encode()
    ).decode()

    url = (
        "https://sandbox.safaricom.co.ke/"
        "mpesa/stkpush/v1/processrequest"
    )

    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }

    payload = {
        "BusinessShortCode": shortcode,
        "Password": password,
        "Timestamp": timestamp,
        "TransactionType": "CustomerPayBillOnline",
        "Amount": int(amount),
        "PartyA": phone_number,
        "PartyB": shortcode,
        "PhoneNumber": phone_number,
        "CallBackURL": settings.MPESA_CALLBACK_URL,
        "AccountReference": account_reference,
        "TransactionDesc": "MtaaFix Waste Collection Payment"
    }

    response = requests.post(
        url,
        json=payload,
        headers=headers,
        timeout=30
    )

    # Display Safaricom response for debugging
    print("STK PUSH STATUS:", response.status_code)
    print("STK PUSH RESPONSE:", response.text)

    response.raise_for_status()

    return response.json()