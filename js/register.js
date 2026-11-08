let registerForm=document.getElementById('register-form');
registerForm.addEventListener('submit',function(event){
    event.preventDefault();
    let fullName= registerForm.fullName.value.trim();
    let email= registerForm.email.value.trim();
    let password= registerForm.password.value.trim();
    let confirmPassword= registerForm.confirmPassword.value.trim();
});
let user = {
    fullName: fullName,
    email: email,
    password: password
}
// localStorage.setItem('user', JSON.stringify(user));
let accounts;
    if (localStorage.getItem('accounts') === null){
    accounts = [];
    } 
    else{
    accounts = JSON.parse(localStorage.getItem('accounts'));

    }
    accounts.push(user);
    localStorage.setItem('accounts', JSON.stringify(accounts));