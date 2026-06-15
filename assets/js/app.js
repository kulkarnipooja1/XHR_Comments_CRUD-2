
const cl = console.log;

const spinner = document.getElementById('spinner');

const commentForm = document.getElementById('commentForm');
const nameControl = document.getElementById('name');
const emailControl = document.getElementById('email');
const bodyControl = document.getElementById('body');

const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('updateBtn');

const commentContainer = document.getElementById('commentContainer');

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const COMMENT_URL = `${BASE_URL}/comments`;


// Sweet Alert
function snackbar(msg, icon){
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 2500,
        showConfirmButton: false
    });
}


// Create Cards
function createCommentCards(arr){

    let result = '';

    arr.forEach(comment => {

        result += `
        <div class="col-md-3 mb-3" id="${comment.id}">
            <div class="card h-100">

                <div class="card-header">
                    <h5 class="commentName mb-0" title="${comment.name}">
                        ${comment.name}
                    </h5>
                </div>

                <div class="card-body">

                    <p>
                        <strong>Email :</strong>
                        <span class="commentEmail">
                            ${comment.email}
                        </span>
                    </p>

                    <p class="commentBody">
                        ${comment.body}
                    </p>

                </div>

                <div class="card-footer d-flex justify-content-between">

                    <button
                        onclick="onEdit(this)"
                        class="btn btn-sm btn-outline-primary">
                        Edit
                    </button>

                    <button
                        onclick="onRemove(this)"
                        class="btn btn-sm btn-outline-danger">
                        Remove
                    </button>

                </div>

            </div>
        </div>
        `;
    });

    commentContainer.innerHTML = result;
}


// GET
function fetchComments(){

    spinner.classList.remove('d-none');

    let xhr = new XMLHttpRequest();

    xhr.open('GET', COMMENT_URL, true);

    xhr.send();

    xhr.onload = function(){

        if(xhr.status >= 200 && xhr.status <= 299){

            let data = JSON.parse(xhr.response);

            createCommentCards(
                data.slice(0, 20).reverse()
            );

        }else{

            snackbar(
                'Failed To Load Comments',
                'error'
            );
        }

        spinner.classList.add('d-none');
    };

    xhr.onerror = function(){

        spinner.classList.add('d-none');

        snackbar(
            'Network Error',
            'error'
        );
    };
}


// POST
function onCommentSubmit(e){

    e.preventDefault();

    let COMMENT_OBJ = {

        name : nameControl.value,
        email : emailControl.value,
        body : bodyControl.value,
        postId : 1
    };

    let xhr = new XMLHttpRequest();

    xhr.open('POST', COMMENT_URL);

    xhr.setRequestHeader(
        'Content-Type',
        'application/json'
    );

    xhr.send(
        JSON.stringify(COMMENT_OBJ)
    );

    xhr.onload = function(){

        if(xhr.status >= 200 && xhr.status <= 299){

            let res = JSON.parse(xhr.response);

            let col = document.createElement('div');

            col.className = 'col-md-3 mb-3';

            col.id = res.id;

            col.innerHTML = `
                <div class="card h-100">

                    <div class="card-header">
                        <h5 class="commentName mb-0" title="${COMMENT_OBJ.name}">
                            ${COMMENT_OBJ.name}
                        </h5>
                    </div>

                    <div class="card-body">

                        <p>
                            <strong>Email :</strong>

                            <span class="commentEmail">
                                ${COMMENT_OBJ.email}
                            </span>
                        </p>

                        <p class="commentBody">
                            ${COMMENT_OBJ.body}
                        </p>

                    </div>

                    <div class="card-footer d-flex justify-content-between">

                        <button
                            onclick="onEdit(this)"
                            class="btn btn-sm btn-outline-primary">
                            Edit
                        </button>

                        <button
                            onclick="onRemove(this)"
                            class="btn btn-sm btn-outline-danger">
                            Remove
                        </button>

                    </div>

                </div>
            `;

            commentContainer.prepend(col);

            commentForm.reset();

            snackbar(
                'Comment Added Successfully',
                'success'
            );
        }
    };

    xhr.onerror = function(){
        snackbar('Network Error', 'error');
    };
}


// EDIT
function onEdit(ele){

    let EDIT_ID = ele.closest('.col-md-3').id;

    localStorage.setItem(
        'EDIT_ID',
        EDIT_ID
    );

    let EDIT_URL =
        `${COMMENT_URL}/${EDIT_ID}`;

    let xhr = new XMLHttpRequest();

    xhr.open('GET', EDIT_URL);

    xhr.send();

    xhr.onload = function(){

        if(xhr.status >= 200 &&
           xhr.status <= 299){

            let res = JSON.parse(
                xhr.response
            );

            nameControl.value =
                res.name;

            emailControl.value =
                res.email;

            bodyControl.value =
                res.body;

            addBtn.classList.add(
                'd-none'
            );

            updateBtn.classList.remove(
                'd-none'
            );
        }
    };
}


// PATCH
function onCommentUpdate(){

    let UPDATE_ID =
        localStorage.getItem(
            'EDIT_ID'
        );

    let UPDATE_URL =
        `${COMMENT_URL}/${UPDATE_ID}`;

    let UPDATE_OBJ = {

        name : nameControl.value,

        email : emailControl.value,

        body : bodyControl.value
    };

    let xhr = new XMLHttpRequest();

    xhr.open(
        'PATCH',
        UPDATE_URL
    );

    xhr.setRequestHeader(
        'Content-Type',
        'application/json'
    );

    xhr.send(
        JSON.stringify(UPDATE_OBJ)
    );

    xhr.onload = function(){

        if(xhr.status >= 200 &&
           xhr.status <= 299){

            let card =
                document.getElementById(
                    UPDATE_ID
                );

            card.querySelector(
                '.commentName'
            ).innerText =
                UPDATE_OBJ.name;

            card.querySelector(
                '.commentEmail'
            ).innerText =
                UPDATE_OBJ.email;

            card.querySelector(
                '.commentBody'
            ).innerText =
                UPDATE_OBJ.body;

            commentForm.reset();

            addBtn.classList.remove(
                'd-none'
            );

            updateBtn.classList.add(
                'd-none'
            );

            snackbar(
                'Comment Updated Successfully',
                'success'
            );
        }
    };

    xhr.onerror = function(){
        snackbar('Network Error', 'error');
    };
}


// DELETE
function onRemove(ele){

    let REMOVE_ID =
        ele.closest('.col-md-3').id;

    Swal.fire({

        title: 'Are you sure?',

        text:
        'Do you want to delete this comment?',

        icon: 'warning',

        showCancelButton: true,

        confirmButtonText:
        'Yes Delete',

        cancelButtonText:
        'Cancel'

    }).then(result => {

        if(result.isConfirmed){

            let REMOVE_URL =
                `${COMMENT_URL}/${REMOVE_ID}`;

            let xhr =
                new XMLHttpRequest();

            xhr.open(
                'DELETE',
                REMOVE_URL
            );

            xhr.send();

            xhr.onload = function(){

                if(xhr.status >= 200 &&
                   xhr.status <= 299){

                    ele.closest(
                        '.col-md-3'
                    ).remove();

                    snackbar(
                        'Comment Deleted Successfully',
                        'success'
                    );
                }
            };

            xhr.onerror = function(){
                snackbar(
                    'Network Error',
                    'error'
                );
            };
        }
    });
}


// Initial Load
fetchComments();


// Events
commentForm.addEventListener(
    'submit',
    onCommentSubmit
);

updateBtn.addEventListener(
    'click',
    onCommentUpdate
);


/*
const cl = console.log;

const spinner = document.getElementById('spinner');

const commentForm = document.getElementById('commentForm');
const nameControl = document.getElementById('name');
const emailControl = document.getElementById('email');
const bodyControl = document.getElementById('body');

const addBtn = document.getElementById('addBtn');
const updateBtn = document.getElementById('updateBtn');

const commentContainer = document.getElementById('commentContainer');

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const COMMENT_URL = `${BASE_URL}/comments`;


// Sweet Alert
function snackbar(msg, icon){
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 2500,
        showConfirmButton: false
    });
}


// Create Cards
function createCommentCards(arr){

    let result = '';

    arr.forEach(comment => {

        result += `
        <div class="col-md-4 mb-3" id="${comment.id}">
            <div class="card h-100">

                <div class="card-header">
                    <h5 class="commentName mb-0">
                        ${comment.name}
                    </h5>
                </div>

                <div class="card-body">

                    <p>
                        <strong>Email :</strong>
                        <span class="commentEmail">
                            ${comment.email}
                        </span>
                    </p>

                    <p class="commentBody">
                        ${comment.body}
                    </p>

                </div>

                <div class="card-footer d-flex justify-content-between">

                    <button
                        onclick="onEdit(this)"
                        class="btn btn-sm btn-outline-primary">
                        Edit
                    </button>

                    <button
                        onclick="onRemove(this)"
                        class="btn btn-sm btn-outline-danger">
                        Remove
                    </button>

                </div>

            </div>
        </div>
        `;
    });

    commentContainer.innerHTML = result;
}


// GET
function fetchComments(){

    spinner.classList.remove('d-none');

    let xhr = new XMLHttpRequest();

    xhr.open('GET', COMMENT_URL, true);

    xhr.send();

    xhr.onload = function(){

        if(xhr.status >= 200 && xhr.status <= 299){

            let data = JSON.parse(xhr.response);

            createCommentCards(
                data.slice(0,20).reverse()
            );

        }else{
            snackbar(
                'Failed To Load Comments',
                'error'
            );
        }

        spinner.classList.add('d-none');
    };

    xhr.onerror = function(){

        spinner.classList.add('d-none');

        snackbar(
            'Network Error',
            'error'
        );
    };
}


// POST
function onCommentSubmit(e){

    e.preventDefault();

    let COMMENT_OBJ = {

        name : nameControl.value,
        email : emailControl.value,
        body : bodyControl.value,
        postId : 1
    };

    let xhr = new XMLHttpRequest();

    xhr.open('POST', COMMENT_URL);

    xhr.setRequestHeader(
        'Content-Type',
        'application/json'
    );

    xhr.send(
        JSON.stringify(COMMENT_OBJ)
    );

    xhr.onload = function(){

        if(xhr.status >= 200 && xhr.status <= 299){

            let res = JSON.parse(
                xhr.response
            );

            let col =
                document.createElement('div');

            col.className =
                'col-md-4 mb-3';

            col.id = res.id;

            col.innerHTML = `
                <div class="card h-100 ">

                    <div class="card-header">
                        <h5 class="commentName">
                            ${COMMENT_OBJ.name}
                        </h5>
                    </div>

                    <div class="card-body">

                        <p>
                            <strong>Email :</strong>

                            <span class="commentEmail">
                                ${COMMENT_OBJ.email}
                            </span>
                        </p>

                        <p class="commentBody">
                            ${COMMENT_OBJ.body}
                        </p>

                    </div>

                    <div class="card-footer d-flex justify-content-between">

                        <button
                            onclick="onEdit(this)"
                            class="btn btn-sm btn-outline-primary">
                            Edit
                        </button>

                        <button
                            onclick="onRemove(this)"
                            class="btn btn-sm btn-outline-danger">
                            Remove
                        </button>

                    </div>

                </div>
            `;

            commentContainer.prepend(col);

            commentForm.reset();

            snackbar(
                'Comment Added Successfully',
                'success'
            );
        }
    };
}


// EDIT
function onEdit(ele){

    let EDIT_ID =
        ele.closest('.col-md-4').id;

    localStorage.setItem(
        'EDIT_ID',
        EDIT_ID
    );

    let EDIT_URL =
        `${COMMENT_URL}/${EDIT_ID}`;

    let xhr = new XMLHttpRequest();

    xhr.open('GET', EDIT_URL);

    xhr.send();

    xhr.onload = function(){

        if(xhr.status >= 200 &&
           xhr.status <= 299){

            let res = JSON.parse(
                xhr.response
            );

            nameControl.value =
                res.name;

            emailControl.value =
                res.email;

            bodyControl.value =
                res.body;

            addBtn.classList.add(
                'd-none'
            );

            updateBtn.classList.remove(
                'd-none'
            );
        }
    };
}


// PATCH
function onCommentUpdate(){

    let UPDATE_ID = localStorage.getItem('EDIT_ID' );
    let UPDATE_URL =`${COMMENT_URL}/${UPDATE_ID}`;

    let UPDATE_OBJ = {
        name : nameControl.value,
        email : emailControl.value,
        body : bodyControl.value
    };

    let xhr = new XMLHttpRequest();
    xhr.open('PATCH', UPDATE_URL );
    xhr.setRequestHeader('Content-Type','application/json');
    xhr.send(JSON.stringify(UPDATE_OBJ));
    xhr.onload = function(){

        if(xhr.status >= 200 &&  xhr.status <= 299){
          
            let card = document.getElementById(UPDATE_ID);
            card.querySelector('.commentName').innerText = UPDATE_OBJ.name;
            card.querySelector('.commentEmail').innerText = UPDATE_OBJ.email;
            card.querySelector('.commentBody').innerText = UPDATE_OBJ.body;
            commentForm.reset();

            addBtn.classList.remove('d-none');
            updateBtn.classList.add('d-none');
            snackbar('Comment Updated Successfully','success');
        }
    };
}


// DELETE
function onRemove(ele){

    let REMOVE_ID = ele.closest('.col-md-4').id;
        

    Swal.fire({
        title: 'Are you sure?',
        text: 'Do you want to delete this comment?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes Delete',
        cancelButtonText: 'Cancel'
    }).then(result => {

        if(result.isConfirmed){

            let REMOVE_URL = `${COMMENT_URL}/${REMOVE_ID}`;
            let xhr = new XMLHttpRequest();
            xhr.open('DELETE', REMOVE_URL);
            xhr.send();
            xhr.onload = function(){

                if(xhr.status >= 200 &&
                   xhr.status <= 299){

                    ele.closest('.col-md-4').remove();
                    snackbar('Comment Deleted Successfully', 'success');
                }
            };
        }
    });
}

fetchComments();
commentForm.addEventListener( 'submit', onCommentSubmit);
updateBtn.addEventListener('click',onCommentUpdate);

*/