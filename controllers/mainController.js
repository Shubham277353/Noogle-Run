function getMainPage(req, res){
    const authCheck = req.isAuthenticated();
    res.render("home", { user: req.user, authenticatedUser: authCheck })
}

export { getMainPage };
