suppressMessages(library(jsonlite)); df <- read.csv("../datasets/policy-panel.csv")
suppressMessages(library(sandwich)); m <- lm(pollution~policy+factor(city)+factor(year),df); po <- df$year>=2015; g <- tapply(df$pollution,list(df$ever_treated,po),mean)
for(y in setdiff(2010:2019,2014)) df[[paste0("d",y)]] <- as.integer(df$year==y & df$ever_treated==1); e <- lm(reformulate(c("factor(city)","factor(year)",paste0("d",setdiff(2010:2019,2014))),"pollution"),df)
cat(toJSON(list(did=(g[2,2]-g[2,1])-(g[1,2]-g[1,1]), twfe=coef(m)[["policy"]], se=sqrt(vcovCL(m,df$city,type="HC1")["policy","policy"]), pre2010=coef(e)[["d2010"]], post2019=coef(e)[["d2019"]]), auto_unbox=TRUE, digits=8), "\n")
