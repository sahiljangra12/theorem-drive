suppressMessages(library(jsonlite)); df <- read.csv("../datasets/correlated-predictors.csv")
X <- as.matrix(df[,-1]); y <- df$y; n <- length(y); lam <- exp(seq(log(.002),log(3),length.out=40)); fo <- (0:(n-1))%%10; ps <- function(v) sqrt(mean((v-mean(v))^2))
st <- function(q){g <- which(q); m <- colMeans(X[g,]); s <- apply(X[g,],2,ps); list(m=m,s=s)}; sc <- function(A,k) t((t(A)-k$m)/k$s)
rf <- function(Z,v,l) solve(crossprod(Z)/nrow(Z)+l*diag(ncol(Z)), crossprod(Z,v-mean(v))/nrow(Z))
lf <- function(Z,v,l){b <- rep(0,ncol(Z)); r <- v-mean(v); for(it in 1:20000){m <- 0; for(j in seq_along(b)){g <- mean(Z[,j]*r)+b[j]; q <- sign(g)*max(0,abs(g)-l); if(q!=b[j]){r <- r-(q-b[j])*Z[,j]; m <- max(m,abs(q-b[j])); b[j] <- q}}; if(m<1e-11) break}; b}
cv <- function(f) sapply(lam,function(l) mean(sapply(0:9,function(k){t <- fo!=k; q <- st(t); mean((y[!t]-mean(y[t])-sc(X[!t,],q)%*%f(sc(X[t,],q),y[t],l))^2)})))
a <- cv(rf); b <- cv(lf); Z <- sc(X,st(rep(TRUE,n))); br <- rf(Z,y,lam[which.min(a)]); bl <- lf(Z,y,lam[which.min(b)])
cat(toJSON(list(lambda_ridge=lam[which.min(a)], lambda_lasso=lam[which.min(b)], cv_ridge=min(a), cv_lasso=min(b), nonzero_lasso=sum(bl!=0), ridge_x1=br[1], ridge_x2=br[2], lasso_x1=bl[1]), auto_unbox=TRUE, digits=8), "\n")
