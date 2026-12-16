function calculateCapacity({seats,applications,shortlisted=0,offers=0}={}) {
 const values={seats:Number(seats),applications:Number(applications),shortlisted:Number(shortlisted),offers:Number(offers)};
 for(const [key,value] of Object.entries(values)) if(!Number.isInteger(value)||value<0) throw new RangeError(key+' must be a non-negative integer');
 if(values.shortlisted>values.applications||values.offers>values.shortlisted) throw new RangeError('Pipeline counts exceed preceding stage');
 return {...values,seatsRemaining:Math.max(0,values.seats-values.offers),applicationsPerSeat:values.seats?Math.round(values.applications/values.seats*100)/100:null,filled:values.offers>=values.seats};
}
module.exports={calculateCapacity};