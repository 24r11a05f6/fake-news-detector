# 📰 Fake News Detector


Fake News Detector is a Machine Learning web application that classifies news articles as **Fake** or **Real**. The application uses Natural Language Processing (NLP) techniques to preprocess text and a trained machine learning model to make predictions through a simple web interface.

This project demonstrates the complete machine learning workflow, including data preprocessing, feature extraction, model training, and deployment using Flask.


## 🚀 Features

- Detects fake and real news articles
- Machine Learning-based prediction
- User-friendly web interface
- Fast and accurate text analysis

## 🛠️ Technologies Used

- Python
- Flask
- Scikit-learn
- NLTK
- HTML
- CSS
- JavaScript

## 📂 Project Structure

```
fake-news-detector/
├── app.py
├── requirements.txt
├── templates/
│   └── index.html
├── static/
│   ├── style.css
│   └── script.js
└── README.md
```

## ⚙️ Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/24r11a05f6/fake-news-detector.git
   ```

2. Go to the project folder:
   ```bash
   cd fake-news-detector
   ```

3. Install the required packages:
   ```bash
   pip install -r requirements.txt
   ```

4. Run the application:
   ```bash
   python app.py
   ```

5. Open your browser and visit:
   ```
   http://127.0.0.1:5000
   ```

   ## 📖 How to Use

1. Launch the application.
2. Open the application in your web browser.
3. Copy any news article or headline.
4. Paste the news text into the input box.
5. Click the **Predict** button.
6. The model analyzes the text.
7. The application displays whether the news is **Fake** or **Real**.

---

## 🔍 How It Works

- The input text is cleaned and preprocessed.
- Stop words and unnecessary symbols are removed.
- The processed text is converted into numerical features using the TF-IDF Vectorizer.
- The trained Machine Learning model predicts whether the news is fake or real.
- The result is displayed instantly on the web page.

---
## 👨‍💻 Author

Shanmukha Sai
