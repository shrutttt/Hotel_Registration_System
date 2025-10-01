
let reservations = {};

// Table configuration
const tables = {
  6: { total: 2, online: 1 }, // 50% online
  4: { total: 6, online: 2 }, // 33% online
  2: { total: 2, online: 1 }, // 50% online
};


const checkBtn = document.getElementById("checkBtn");
const bookBtn = document.getElementById("bookBtn");
const suggestion = document.getElementById("suggestion");
const reservationList = document.getElementById("reservationList");

let currentCheck = null;

// Validate date: today or tomorrow
function validDate(selectedDate) {
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  const sd = new Date(selectedDate);
  return sd.toDateString() === today.toDateString() || sd.toDateString() === tomorrow.toDateString();
}

// Check if peak hour
function isPeakHour(hour) {
  return hour === 20; 
}


function initHour(date, hour) {
  if (!reservations[date]) reservations[date] = {};
  if (!reservations[date][hour]) {
    reservations[date][hour] = {};
    for (let size in tables) {
      
      reservations[date][hour][size] = tables[size].online;
    }
  }
}


function allocateTables(slotTables, guests) {
  let allocation = {};
  let remaining = guests;
  const sizes = [6, 4, 2]; 

  for (let size of sizes) {
    if (slotTables[size] > 0) {
      let needed = Math.min(Math.floor(remaining / size), slotTables[size]);
      if (needed > 0) {
        allocation[size] = needed;
        remaining -= needed * size;
      }
    }
  }

  
  for (let size of sizes) {
    if (remaining > 0 && slotTables[size] - (allocation[size] || 0) > 0) {
      allocation[size] = (allocation[size] || 0) + 1;
      remaining = 0;
      break;
    }
  }

  return remaining === 0 ? allocation : null;
}


checkBtn.addEventListener("click", () => {
  const name = document.getElementById("name").value.trim();
  const date = document.getElementById("date").value;
  const time = document.getElementById("time").value;
  const guests = parseInt(document.getElementById("guests").value);
  const food = document.getElementById("food").value;

  if (!name || !date || !time || !guests || !food) {
    suggestion.textContent = "Please fill all fields.";
    return;
  }

  if (!validDate(date)) {
    suggestion.textContent = "You can book only for today or tomorrow.";
    return;
  }

  const bookingHour = parseInt(time.split(":")[0]);

  if (bookingHour < 18 || bookingHour > 22) {
    suggestion.textContent = "Booking allowed only between 6 PM - 10 PM.";
    return;
  }

  initHour(date, bookingHour);
  const slotTables = reservations[date][bookingHour];

  
  if (isPeakHour(bookingHour)) {
    
    for (let size in slotTables) {
      slotTables[size] = Math.max(0, Math.floor(slotTables[size] * 0.7));
    }
  }

  const allocation = allocateTables(slotTables, guests);

  if (allocation) {
    suggestion.textContent = `Table available! Allocation: ${JSON.stringify(allocation)} at ${bookingHour}:00. Click Confirm to book.`;
    currentCheck = { name, date, bookingHour, guests, food, allocation };
    bookBtn.disabled = false;
  } else {
    suggestion.textContent = `No table available at ${bookingHour}:00. Try another time.`;
    bookBtn.disabled = true;
  }
});


bookBtn.addEventListener("click", () => {
  if (!currentCheck) return;

  const { name, date, bookingHour, guests, food, allocation } = currentCheck;

  
  for (let size in allocation) {
    reservations[date][bookingHour][size] -= allocation[size];
  }

  const allocationText = Object.entries(allocation)
    .map(([size, count]) => `${count} x ${size}-seater`)
    .join(", ");

  const msg = `✔ ${name} booked ${allocationText} at ${bookingHour}:00 on ${date} for ${guests} guests [${food}]. Avg time: 1 hr.`;
  const li = document.createElement("li");
  li.textContent = msg;
  reservationList.appendChild(li);

  suggestion.textContent = "Booking confirmed!";
  bookBtn.disabled = true;
  currentCheck = null;

  document.getElementById("reservationForm").reset();
});
