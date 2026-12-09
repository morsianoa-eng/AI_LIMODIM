let courses = [];

function createCourse(){

const name =
document.getElementById("courseName").value;

const desc =
document.getElementById("courseDesc").value;

const category =
document.getElementById("category").value;

if(!name){
alert("יש להזין שם קורס");
return;
}

courses.push({
name,
desc,
category
});

renderCourses();

document.getElementById("courseName").value = "";
document.getElementById("courseDesc").value = "";

}

function renderCourses(){

const container =
document.getElementById("courses");

container.innerHTML = "";

courses.forEach(course => {

container.innerHTML += `
<div class="course">
<h3>${course.name}</h3>
<p>${course.desc}</p>

<div class="badge">
${course.category}
</div>

</div>
`;

});

}

async function processFiles(){

const input =
document.getElementById("fileUpload");

if(input.files.length === 0){

alert("לא נבחרו קבצים");

return;
}

const formData =
new FormData();

for(const file of input.files){

formData.append(
"files",
file
);

}

const response = await fetch(
"/upload",
{
method:"POST",
body:formData
}
);

const result =
await response.json();

alert(
`${result.files.length} קבצים הועלו`
);

}
