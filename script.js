function nextStep(stepNumber){
    document.querySelectorAll(".step").forEach(s => s.classList.remove("active"));
    document.getElementById("step"+stepNumber).classList.add("active");

    // Update progress bar
    let percent = (stepNumber / 4) * 100;
    document.getElementById("progressBar").style.width = percent + "%";
    document.getElementById("progressText").innerText = 
        "Step " + stepNumber + " of 4";
}

function val(id){
    return parseFloat(document.getElementById(id).value) || 0;
}

function toggleDiet(){
    let diet = document.getElementById("diet").value;
    let veg = document.getElementById("vegSection");
    let nonVeg = document.getElementById("nonVegSection");

    if(diet == 1){
        veg.style.display = "block";
        nonVeg.style.display = "none";
    }
    else if(diet == 2){
        veg.style.display = "none";
        nonVeg.style.display = "block";
    }
    else{
        veg.style.display = "block";
        nonVeg.style.display = "block";
    }
}

function calculate(){

    const factors = {
        petrol: 2.31,
        diesel: 2.68,
        cng: 2.75,
        lpg: 42.0,
        bus: 0.05,
        train: 0.03,
        domestic_flight: 75.0,
        international_flight: 110.0,
        organic_waste: 0.5,
        plastic_waste: 2.5,
        water: 0.0003,
        clothing: 15.0,
        electronics: 50.0
    };

    const regions = {
        india: {grid:0.82, avg:2.0, name:"India"},
        us: {grid:0.38, avg:14.7, name:"United States"},
        eu: {grid:0.25, avg:6.4, name:"European Union"},
        asia: {grid:0.65, avg:4.7, name:"Rest of Asia"}
    };

    let region = regions[document.getElementById("region").value];
    let baselineType = document.getElementById("baseline").value;

    let baselineAvg = region.avg;

    if(region.name === "India"){
        if(baselineType === "urban") baselineAvg = 3.5;
        else if(baselineType === "rural") baselineAvg = 1.2;
        else baselineAvg = 2.0;
    }

    let diet = document.getElementById("diet").value;

    // ---------------- Scope 1 ----------------
    let scope1 = 0;
    let vehicleType = document.getElementById("vehicleType").value;
    let fuel = val("fuel");

    if(vehicleType == 1) scope1 += fuel*12*factors.petrol;
    if(vehicleType == 2) scope1 += fuel*12*factors.diesel;
    if(vehicleType == 3) scope1 += fuel*12*factors.cng;

    scope1 += val("lpg")*12*factors.lpg;

    // ---------------- Scope 2 ----------------
    let scope2 = val("electricity")*12*region.grid;

    // ---------------- Scope 3 ----------------
    let scope3 = 0;

    scope3 += val("domesticFlight")*factors.domestic_flight;
    scope3 += val("internationalFlight")*factors.international_flight;
    scope3 += val("bus")*factors.bus;
    scope3 += val("train")*factors.train;
    scope3 += val("organicWaste")*12*factors.organic_waste;
    scope3 += val("plasticWaste")*12*factors.plastic_waste;

    let water = val("drinkingWater")+val("bathingWater")+val("otherWater");
    scope3 += water*365*factors.water;

    if(diet==1 || diet==3){
        scope3 += val("rice")*52*2.7;
        scope3 += val("wheat")*52*1.4;
        scope3 += val("pulses")*52*2.0;
        scope3 += val("milk")*52*3.0;
        scope3 += val("vegetable")*52*0.5;
    }

    if(diet==2 || diet==3){
        scope3 += val("chicken")*52*6.0;
        scope3 += val("fish")*52*5.0;
    }

    scope3 += val("clothing")*factors.clothing;
    scope3 += val("electronics")*factors.electronics;

    // ---------------- Soft Validation ----------------
    let zeroWarnings = [];

    if(val("electricity") === 0) zeroWarnings.push("Electricity usage");
    if(val("fuel") === 0 && val("lpg") === 0) zeroWarnings.push("Transport & cooking gas");

    if(zeroWarnings.length >= 2){
        if(!confirm("You reported zero for:\n\n" + zeroWarnings.join("\n") + "\n\nAre you sure this is accurate?")){
            return;
        }
    }

    // ---------------- Totals ----------------
    let totalKg = scope1 + scope2 + scope3;
    let totalTon = totalKg / 1000;
    let percentDiff = ((totalTon - baselineAvg) / baselineAvg) * 100;

    let colorClass = totalTon < baselineAvg ? "green" : "red";

    let badge = "";
let badgeClass = "";

if(percentDiff <= -40){
    badge = "PLATINUM";
    badgeClass = "badge-platinum";
}
else if(percentDiff <= -20){
    badge = "GOLD";
    badgeClass = "badge-gold";
}
else if(percentDiff < 0){
    badge = "SILVER";
    badgeClass = "badge-silver";
}
else if(percentDiff <= 30){
    badge = "BRONZE";
    badgeClass = "badge-bronze";
}
else{
    badge = "RED ZONE";
    badgeClass = "badge-red";
}

    // ---------------- Severity ----------------
    let severityClass = "";
    let severityMessage = "";

    if(totalTon < baselineAvg){
        severityClass = "safe";
        severityMessage = "🌱 You are below average. Strong position.";
    }
    else if(totalTon < baselineAvg * 1.5){
        severityClass = "warning";
        severityMessage = "⚠ You are moderately above average. Improvement recommended.";
    }
    else{
        severityClass = "danger";
        severityMessage = "🚨 High carbon footprint. Strong reduction required.";
    }

    // ---------------- Baseline Label ----------------
    let baselineLabel = "";

    if(region.name === "India"){
        if(baselineType === "urban") baselineLabel = "Average Urban Indian";
        else if(baselineType === "rural") baselineLabel = "Average Rural Indian";
        else baselineLabel = "Average Indian";
    }
    else{
        baselineLabel = "Average person in " + region.name;
    }

    // ----- Prepare Share Card -----

let shareCard = document.getElementById("shareCard");
let shareNumber = document.getElementById("shareNumber");
let shareCompare = document.getElementById("shareCompare");


// Fill data
shareNumber.innerText = totalTon.toFixed(2);

let compareWord = percentDiff >= 0 ? "MORE" : "LESS";

shareCompare.innerHTML = `
<div style="font-size:120px; font-weight:bold;">
${Math.abs(percentDiff).toFixed(0)}% ${compareWord}
</div>
<div style="font-size:60px; margin-top:20px;">
than ${baselineLabel}
</div>
`;

// Inject badge AFTER share data is ready
let badgeEl = document.getElementById("shareBadge");

if(badgeEl){
    badgeEl.innerText = badge;
    badgeEl.className = "share-badge " + badgeClass;
}
// Dynamic background theme

shareCard.classList.remove("green-theme", "red-theme");

if(totalTon < baselineAvg){
    shareCard.classList.add("green-theme");
}
else{
    shareCard.classList.add("red-theme");
}

    // ---------------- Result HTML ----------------
    let result = `
    <div class="result-card">
        <h2>Your Annual Carbon Footprint</h2>
        <div class="big-number ${colorClass}">
            ${totalTon.toFixed(2)}
            <span> tons CO₂/year</span>
        </div>
    </div>

    <div class="severity-box ${severityClass}">
        ${severityMessage}
    </div>

    <div class="comparison">
        The ${baselineLabel} emits 
        <strong>${baselineAvg.toFixed(1)} tons CO₂/year</strong><br><br>
        You emit <strong>${totalTon.toFixed(2)} tons CO₂/year</strong><br><br>
        <strong>${Math.abs(percentDiff).toFixed(0)}% 
        ${percentDiff >= 0 ? "MORE" : "LESS"}</strong> than average
    </div>
    `;

    // ---------------- Breakdown ----------------
    if(totalKg > 0){
        let s1 = ((scope1/totalKg)*100).toFixed(0);
        let s2 = ((scope2/totalKg)*100).toFixed(0);
        let s3 = ((scope3/totalKg)*100).toFixed(0);

  result += `
        <div class="section-card">
        <h3>Emission Breakdown</h3>

        🚗 Direct Fuel & Gas Use: <strong>${s1}%</strong><br>
        ⚡ Electricity Consumption: <strong>${s2}%</strong><br>
        🛍 Lifestyle & Indirect Activities: <strong>${s3}%</strong><br>
        `;
    }

    // ---------------- What-If ----------------
    result += `
<div class="section-card">
<h3>What-If Scenarios</h3>
`;

if(diet == 2 || diet == 3){
    let meatEmission = val("chicken")*52*6 + val("fish")*52*5;
    let meatReduction = meatEmission*0.5/1000;

    if(meatReduction > 0){
        result += `
        <div class="whatif-item">
        Reducing meat by 50% saves ${meatReduction.toFixed(2)} tons/year.
        </div>
        `;
    }
}

if(diet == 1){
    result += `
    <div class="whatif-item">
    You already avoid meat — strong climate choice.
    </div>
    `;
}

let solarSavings = val("electricity")*12*(region.grid-0.05)/1000;

result += `
<div class="whatif-item">
Switching to solar saves approx ${solarSavings.toFixed(2)} tons/year.
</div>
`;

result += `</div>`;
    // ---------------- Offset ----------------
    result += `<h3>Offset</h3>`;
    result += `Trees Required: ${(totalKg/21).toFixed(0)}<br>`;
    result += `Estimated Offset Cost: ₹ ${(totalTon*600).toFixed(2)}`;

    document.getElementById("result").innerHTML = result;
    document.querySelectorAll(".step").forEach(s => s.classList.remove("active"));
    document.getElementById("result").classList.add("active");
}

window.onload = function(){
    toggleDiet();
    document.getElementById("step1").classList.add("active");
}

   function downloadShareCard(){

    let shareCard = document.getElementById("shareCard");

    shareCard.style.display = "flex";

    html2canvas(shareCard).then(canvas => {

        let link = document.createElement("a");
        link.download = "carbon-score.png";
        link.href = canvas.toDataURL();
        link.click();

        shareCard.style.display = "none";
    });
}