let innerUploadImage = document.querySelector(".inner-upload-image");
let input = document.querySelector("#file-input"); 
let image = document.querySelector("#image");
let btn = document.querySelector("#solve-btn"); 
let text = document.querySelector("#text");
let output = document.querySelector(".output");

const API_KEY="AIzaSyDVDtQ1BM3wc3Uqv5C2oBRGxNyOn5tT2yc"; 
const Api_url = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

let fileDetails = {
    mime_type: null,
    data: null
};

async function generateResponse() {
    if (!fileDetails.data) {
        alert("Please upload an image first!");
        return;
    }

    text.innerHTML = "Thinking...";
    output.style.display = "block";

    
    const promptText = `
    Solve the mathematical problem in the image by providing 2 to 5 different methods (ranging from easiest/basic to advanced/shortcut if applicable).
    
    For EACH method, construct the output using this exact HTML structure so it displays side-by-side:
    
    <div class="method-container" style="margin-bottom: 30px; border-bottom: 2px solid #eee; padding-bottom: 15px;">
        <h3>Method Name (e.g., Method 1: Basic Algebraic Way)</h3>
        <div class="split-box" style="display: flex; gap: 20px;">
            <div class="left-solve" style="flex: 1; padding-right: 10px; border-right: 1px solid #ddd;">
                <strong>Step-by-Step Solution:</strong><br>
                [Put the complete numerical solving steps here. Use <br> for new lines]
            </div>
            <div class="right-details" style="flex: 1; background-color: #f9f9f9; padding: 10px; border-radius: 5px;">
                <strong>Formulas & Concepts Used:</strong><br>
                [Explain how to solve, why this method works, and mention all formulas used here]
            </div>
        </div>
    </div>
    
    Do not use markdown blocks like \`\`\`html. Return the pure HTML structure inside your response text. Do not use symbols like '$'. Keep explanations clean and simple.
    `;

    const RequestOption = {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            "contents": [{
                "parts": [
                    { "text": promptText },
                    {
                        "inline_data": {
                            "mime_type": fileDetails.mime_type,
                            "data": fileDetails.data
                        }
                    }
                ]
            }]
        })
    };

    try {
        let response = await fetch(Api_url, RequestOption);
        let data = await response.json();
        
        if (data.error) {
            text.innerHTML = `<strong>API Error:</strong> ${data.error.message} (Code: ${data.error.code})`;
            console.error("Google API Error:", data.error);
            return;
        }

        if (data.candidates && data.candidates[0].finishReason && data.candidates[0].finishReason !== "STOP") {
            text.innerHTML = `<strong>Generation Blocked:</strong> Reason is ${data.candidates[0].finishReason}.`;
            return;
        }

        if (data.candidates && data.candidates[0].content && data.candidates[0].content.parts[0].text) {
            let apiResponse = data.candidates[0].content.parts[0].text;
            
            
            let cleanHtml = apiResponse.replace(/```html/g, "").replace(/```/g, "");
            
            
            text.innerHTML = cleanHtml;
        } else {
            text.innerHTML = "Received an unexpected response structure from the server.";
        }
    } catch (error) {
        console.error("Fetch Execution Error:", error);
        text.innerHTML = "A network error occurred while reaching the server.";
    }
}


input.addEventListener("change", () => {
    const file = input.files[0];
    if (!file) return;

    let reader = new FileReader();
    reader.onload = (e) => {
        let base64data = e.target.result.split(",")[1];
        fileDetails.mime_type = file.type;
        fileDetails.data = base64data;

        let uploadSpan = innerUploadImage.querySelector("span");
        let uploadIcon = document.querySelector("#icon");
        
        if (uploadSpan) uploadSpan.style.display = "none";
        if (uploadIcon) uploadIcon.style.display = "none";
        
        image.style.display = "block";
        image.src = `data:${fileDetails.mime_type};base64,${fileDetails.data}`;
    };
    reader.readAsDataURL(file);
});

btn.addEventListener("click", generateResponse);
innerUploadImage.addEventListener("click", () => { input.click(); });