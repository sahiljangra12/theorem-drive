suppressMessages(library(jsonlite)); n <- 30; p <- seq(.01,.99,length.out=393); k <- 0:n; z <- qnorm(.975); ph <- k/n
cv <- function(lo,hi) sapply(p, function(q) sum(dbinom(k,n,q)[lo<=q & q<=hi]))
se <- sqrt(ph*(1-ph)/n); w <- cv(pmax(0,ph-z*se), pmin(1,ph+z*se)); c0 <- (ph+z^2/(2*n))/(1+z^2/n); h <- z/(1+z^2/n)*sqrt(ph*(1-ph)/n+z^2/(4*n^2)); s <- cv(c0-h,c0+h)
cp <- cv(ifelse(k==0,0,qbeta(.025,k,n-k+1)), ifelse(k==n,1,qbeta(.975,k+1,n-k)))
cat(toJSON(list(wald_mean=mean(w), wald_min=min(w), wilson_mean=mean(s), wilson_min=min(s), cp_min=min(cp)), auto_unbox=TRUE, digits=8), "\n")
