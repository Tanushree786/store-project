from flask import Flask, render_template, request, redirect, url_for, session, jsonify

app = Flask(__name__)
app.secret_key = 'your_secret_key_here'

users_db = {}

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/signup', methods=['GET', 'POST'])
def signup():
    if request.method == 'POST':
        username = request.form['username']
        password = request.form['password']
        if username in users_db:
            return jsonify({'success': False, 'message': 'Username already exists'})
        users_db[username] = {"password": password, "bill": []}
        return jsonify({'success': True, 'message': 'Account created successfully'})
    return render_template('signup.html')

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form['username']
        password = request.form['password']
        if username not in users_db or password != users_db[username]["password"]:
            return jsonify({'success': False, 'message': 'Invalid credentials'})
        session['username'] = username
        return jsonify({'success': True, 'message': 'Login successful'})
    return render_template('login.html')

@app.route('/dashboard')
def dashboard():
    if 'username' not in session:
        return redirect(url_for('login'))
    return render_template('dashboard.html', username=session['username'])

@app.route('/add_item', methods=['POST'])
def add_item():
    if 'username' not in session:
        return jsonify({'success': False, 'message': 'Not logged in'})
    item_name = request.form['item_name']
    item_price = float(request.form['item_price'])
    users_db[session['username']]["bill"].append({"name": item_name, "price": item_price})
    return jsonify({'success': True, 'message': 'Item added successfully'})

@app.route('/view_bill')
def view_bill():
    if 'username' not in session:
        return jsonify({'success': False, 'message': 'Not logged in'})
    return jsonify({'success': True, 'bill': users_db[session['username']]["bill"]})

@app.route('/finalize_bill')
def finalize_bill():
    if 'username' not in session:
        return jsonify({'success': False, 'message': 'Not logged in'})
    bill = users_db[session['username']]["bill"].copy()
    users_db[session['username']]["bill"] = []
    total = sum(item['price'] for item in bill)
    return jsonify({'success': True, 'bill': bill, 'total': total, 'message': 'Bill finalized successfully'})

@app.route('/logout')
def logout():
    session.pop('username', None)
    return redirect(url_for('home'))

if __name__ == '__main__':
    app.run(debug=False)
