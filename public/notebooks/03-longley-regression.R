suppressMessages(library(jsonlite)); df <- read.csv("../datasets/longley.csv")
m <- lm(employed ~ gnp_deflator+gnp+unemployed+armed_forces+population+year, df); d <- update(m, data=df[-16,]); X <- model.matrix(m)[,-1]
v <- sapply(1:6, function(j) 1/(1-summary(lm(X[,j]~X[,-j]))$r.squared))
cat(toJSON(list(b_gnp=coef(m)[["gnp"]], b_unemployed=coef(m)[["unemployed"]], r2=summary(m)$r.squared, max_vif=max(v), b_gnp_drop=coef(d)[["gnp"]]), auto_unbox=TRUE, digits=8), "\n")
