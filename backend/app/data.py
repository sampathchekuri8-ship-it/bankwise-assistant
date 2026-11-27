from datetime import date


TRANSACTIONS = [
    {"id": "TX-1048", "date": "2026-11-26", "merchant": "Northstar Market", "category": "Groceries", "amount": -42.18, "currency": "GBP", "note": "Weekly food shop"},
    {"id": "TX-1047", "date": "2026-11-25", "merchant": "Streamberry", "category": "Subscriptions", "amount": -10.99, "currency": "GBP", "note": "Monthly video plan"},
    {"id": "TX-1046", "date": "2026-11-24", "merchant": "City Transit", "category": "Transport", "amount": -7.40, "currency": "GBP", "note": "Travel card top-up"},
    {"id": "TX-1045", "date": "2026-11-22", "merchant": "Green Basket", "category": "Groceries", "amount": -26.73, "currency": "GBP", "note": "Local groceries"},
    {"id": "TX-1044", "date": "2026-11-20", "merchant": "Brighton Books", "category": "Shopping", "amount": -18.50, "currency": "GBP", "note": "Paperback books"},
    {"id": "TX-1043", "date": "2026-11-18", "merchant": "CloudBox", "category": "Subscriptions", "amount": -4.99, "currency": "GBP", "note": "Monthly storage plan"},
    {"id": "TX-1042", "date": "2026-11-15", "merchant": "Northstar Market", "category": "Groceries", "amount": -35.62, "currency": "GBP", "note": "Food shop"},
    {"id": "TX-1041", "date": "2026-11-14", "merchant": "Studio Pilates", "category": "Wellbeing", "amount": -24.00, "currency": "GBP", "note": "Class pass"},
    {"id": "TX-1040", "date": "2026-11-12", "merchant": "Acorn Design Co", "category": "Income", "amount": 1840.00, "currency": "GBP", "note": "Monthly salary"},
    {"id": "TX-1039", "date": "2026-11-10", "merchant": "City Transit", "category": "Transport", "amount": -7.40, "currency": "GBP", "note": "Travel card top-up"},
    {"id": "TX-1038", "date": "2026-11-08", "merchant": "Corner Coffee", "category": "Food & drink", "amount": -5.80, "currency": "GBP", "note": "Coffee and pastry"},
    {"id": "TX-1037", "date": "2026-11-03", "merchant": "Rentway Homes", "category": "Housing", "amount": -740.00, "currency": "GBP", "note": "Monthly rent"},
]

ACCOUNT = {
    "name": "Everyday account",
    "holder": "Alex Morgan",
    "number": "••••  2841",
    "balance": 2468.32,
    "currency": "GBP",
    "as_of": date(2026, 11, 27).isoformat(),
}
